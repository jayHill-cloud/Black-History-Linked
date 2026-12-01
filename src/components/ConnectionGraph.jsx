
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from "react";
import * as d3 from "d3";
import "./ConnectionGraph.css";

function reducedMotion() {
  return typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function fitTransform(nodes, width, height) {
  if (!nodes.length) return d3.zoomIdentity;
  const xs = nodes.map((node) => node.x ?? width / 2);
  const ys = nodes.map((node) => node.y ?? height / 2);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = Math.max(0.3, Math.min(2,
    (width - 36) / (maxX - minX + 110),
    (height - 36) / (maxY - minY + 110)
  ));
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  return d3.zoomIdentity
    .translate(width / 2 - centerX * scale, height / 2 - centerY * scale)
    .scale(scale);
}

function camera(svg, zoom, method, argument, duration = 350) {
  if (reducedMotion()) {
    svg.call(method, argument);
  } else {
    svg.transition().duration(duration).call(method, argument);
  }
}

const ConnectionGraph = forwardRef(function ConnectionGraph(
  { graph, onSelect, selected },
  ref
) {
  const svgRef = useRef(null);

  // Stores the active D3 zoom behavior and graph nodes.
  const graphControllerRef = useRef(null);
  const [viewport, setViewport] = useState({ width: 1100, height: 650 });

  // Match the SVG coordinate system to its actual CSS size. Otherwise a
  // 1100px-wide desktop graph shrinks to illegible text on a 320px phone.
  useEffect(() => {
    const element = svgRef.current;
    if (!element) return;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const width = Math.max(280, Math.round(rect.width));
      const height = Math.max(320, Math.round(rect.height));
      setViewport((previous) => previous.width === width && previous.height === height
        ? previous : { width, height });
    };
    measure();
    const observer = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(measure) : null;
    observer?.observe(element);
    return () => observer?.disconnect();
  }, []);

  useEffect(() => {
    if (!graph || !svgRef.current) return;

    const { width, height } = viewport;
    const compact = width < 650;

    // D3 changes node/link objects during simulation.
    // Clone the API data so React's state isn't mutated.
    const nodes = graph.nodes.map((node) => ({ ...node }));
    const links = graph.links.map((link) => ({ ...link }));

    const nodeById = new Map(
      nodes.map((node) => [node.id, node])
    );

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    svg.attr("viewBox", `0 0 ${width} ${height}`);

    // Group everything together so zoom/pan works.
    const container = svg.append("g");

    // Zoom and pan controls
    const zoom = d3.zoom()
      .scaleExtent([0.3, 4])
      .on("zoom", (event) => {
        container.attr("transform", event.transform);
      });

    svg.call(zoom);
    // Avoid browser default double-tap handling when the graph is active.
    svg.on("dblclick.zoom", null);

    graphControllerRef.current = {
      svg,
      zoom,
      nodes,
      width,
      height
    };

    // Physics simulation
    const simulation = d3.forceSimulation(nodes)
      .force(
        "link",
        d3.forceLink(links)
          .id((node) => node.id)
          .distance((link) =>
            link.type === "event-issue"
              ? (compact ? 112 : 175)
              : (compact ? 95 : 130)
          )
      )
      .force(
        "charge",
        d3.forceManyBody().strength(compact ? -210 : -320)
      )
      .force(
        "center",
        d3.forceCenter(width / 2, height / 2)
      )
      .force(
        "collision",
        d3.forceCollide().radius(compact ? 47 : 65)
      );

    // Visible relationship lines
    const linkGroup = container
      .append("g")
      .attr("class", "graph-links");

    const linkLines = linkGroup
      .selectAll(".graph-link")
      .data(links)
      .join("line")
      .attr("class", "graph-link")
      .attr("stroke", (link) =>
        link.type === "event-issue"
          ? "#AD302C"
          : "#B7A18E"
      )
      .attr("stroke-width", (link) =>
        link.type === "event-issue" ? 2.5 : 1.5
      );

    // Wide, invisible lines make connections easier to click.
    const linkTargets = linkGroup
      .selectAll(".graph-link-target")
      .data(links)
      .join("line")
      .attr("class", "graph-link-target")
      .attr("stroke", "transparent")
      .attr("stroke-width", compact ? 28 : 22)
      .style("cursor", "pointer")
      .on("click", (event, link) => {
        event.stopPropagation();

        onSelect({
          kind: "connection",
          ...link,
          sourceNode: nodeById.get(link.source.id),
          targetNode: nodeById.get(link.target.id)
        });
      });

    linkTargets
      .append("title")
      .text((link) =>
        `${link.relationship_type || "Historical relationship"}: click for explanation`
      );

    // Node containers
    const nodeGroup = container
      .append("g")
      .attr("class", "graph-nodes");

    const nodeElements = nodeGroup
      .selectAll(".graph-node")
      .data(nodes)
      .join("g")
      .attr("class", "graph-node")
      // The keyboard/screen-reader interface is the searchable list beside
      // the graph, so visual SVG points do not create hundreds of Tab stops.
      .attr("tabindex", -1)
      .style("cursor", "pointer")
      .on("click", (event, node) => {
        event.stopPropagation();

        onSelect({
          kind: "node",
          ...node
        });
      });

    // Circle styles distinguish events and issues.
    nodeElements
      .append("circle")
      .attr("r", (node) =>
        node.type === "issue" ? 20 : 15
      )
      .attr("fill", (node) =>
        node.type === "issue"
          ? "#211B18"
          : "#AD302C"
      )
      .attr("stroke", "#F4E7CC")
      .attr("stroke-width", 3);

    // Short readable node labels
    nodeElements
      .append("text")
      .attr("class", "graph-node-label")
      .attr("text-anchor", "middle")
      .attr("y", -28)
      .text((node) => {
        const title = node.title || "";

        return title.length > 25
          ? `${title.slice(0, 25)}…`
          : title;
      });

    // Full titles appear when hovered.
    nodeElements
      .append("title")
      .text((node) => node.title);

    // Dragging nodes
    const drag = d3.drag()
      .on("start", (event, node) => {
        if (!event.active) {
          simulation.alphaTarget(0.3).restart();
        }

        node.fx = node.x;
        node.fy = node.y;
      })
      .on("drag", (event, node) => {
        node.fx = event.x;
        node.fy = event.y;
      })
      .on("end", (event, node) => {
        if (!event.active) {
          simulation.alphaTarget(0);
        }

        node.fx = null;
        node.fy = null;
      });

    nodeElements.call(drag);

    // Update positions continuously during the simulation.
    function updatePositions() {
      linkLines
        .attr("x1", (link) => link.source.x)
        .attr("y1", (link) => link.source.y)
        .attr("x2", (link) => link.target.x)
        .attr("y2", (link) => link.target.y);

      linkTargets
        .attr("x1", (link) => link.source.x)
        .attr("y1", (link) => link.source.y)
        .attr("x2", (link) => link.target.x)
        .attr("y2", (link) => link.target.y);

      nodeElements.attr(
        "transform",
        (node) => `translate(${node.x},${node.y})`
      );
    }
    simulation.on("tick", updatePositions);

    // On narrow screens, settle the layout once and fit it into view.
    // Respect reduced motion on all screen sizes by avoiding moving nodes.
    if (compact || reducedMotion()) {
      simulation.stop();
      simulation.tick(160);
      updatePositions();
      svg.call(zoom.transform, fitTransform(nodes, width, height));
    }

    return () => {
      simulation.stop();
      svg.interrupt();
      svg.on(".zoom", null);
      nodeElements.on(".drag", null);

      graphControllerRef.current = null;
    };
  }, [graph, onSelect, viewport]);


  // =============================================
  // HIGHLIGHT SELECTED NODES AND CONNECTIONS
  // =============================================

  useEffect(() => {
    if (!graph || !svgRef.current) return;

    const svg = d3.select(svgRef.current);

    // D3 sometimes replaces link ID strings with
    // node objects. This function handles both.
    const getNodeId = (endpoint) =>
      typeof endpoint === "object"
        ? endpoint.id
        : endpoint;

    // Track which nodes and links should stand out.
    const highlightedNodeIds = new Set();
    const highlightedLinkIds = new Set();

    const selectedNodeId =
      selected?.kind === "node"
        ? selected.id
        : null;

    const selectedLinkId =
      selected?.kind === "connection"
        ? selected.id
        : null;

    const hasSelection =
      Boolean(selectedNodeId || selectedLinkId);

    // -------------------------------------------
    // CASE 1: A NODE WAS SELECTED
    // -------------------------------------------

    if (selectedNodeId) {
      highlightedNodeIds.add(selectedNodeId);

      // Find connections directly attached
      // to the selected historical event or issue.
      graph.links.forEach((link) => {
        const sourceId = getNodeId(link.source);
        const targetId = getNodeId(link.target);

        if (
          sourceId === selectedNodeId ||
          targetId === selectedNodeId
        ) {
          highlightedLinkIds.add(link.id);

          // Highlight both ends of the connection.
          highlightedNodeIds.add(sourceId);
          highlightedNodeIds.add(targetId);
        }
      });
    }

    // -------------------------------------------
    // CASE 2: A CONNECTION WAS SELECTED
    // -------------------------------------------

    if (selectedLinkId) {
      highlightedLinkIds.add(selectedLinkId);

      const matchingLink = graph.links.find(
        (link) => link.id === selectedLinkId
      );

      if (matchingLink) {
        highlightedNodeIds.add(
          getNodeId(matchingLink.source)
        );

        highlightedNodeIds.add(
          getNodeId(matchingLink.target)
        );
      }
    }

    // -------------------------------------------
    // UPDATE NODE APPEARANCE
    // -------------------------------------------

    svg.selectAll(".graph-node")
      .classed("is-selected", (node) =>
        selectedNodeId === node.id
      )
      .classed("is-connected", (node) =>
        hasSelection &&
        highlightedNodeIds.has(node.id) &&
        node.id !== selectedNodeId
      )
      .classed("is-dimmed", (node) =>
        hasSelection &&
        !highlightedNodeIds.has(node.id)
      );

    // -------------------------------------------
    // UPDATE CONNECTION LINE APPEARANCE
    // -------------------------------------------

    svg.selectAll(".graph-link")
      .classed("is-highlighted", (link) =>
        hasSelection &&
        highlightedLinkIds.has(link.id)
      )
      .classed("is-dimmed", (link) =>
        hasSelection &&
        !highlightedLinkIds.has(link.id)
      );

  }, [graph, selected, viewport]);


  // =============================================
  // GRAPH CAMERA CONTROLS
  // =============================================

  useImperativeHandle(ref, () => ({
    zoomIn() {
      const controller = graphControllerRef.current;
      if (!controller) return;
      camera(controller.svg, controller.zoom, controller.zoom.scaleBy, 1.35);
    },
    zoomOut() {
      const controller = graphControllerRef.current;
      if (!controller) return;
      camera(controller.svg, controller.zoom, controller.zoom.scaleBy, 1 / 1.35);
    },
    pan(dx, dy) {
      const controller = graphControllerRef.current;
      if (!controller) return;
      const { svg, zoom } = controller;
      if (reducedMotion()) svg.call(zoom.translateBy, dx, dy);
      else svg.transition().duration(200).call(zoom.translateBy, dx, dy);
    },
    resetView() {
      const controller = graphControllerRef.current;
      if (!controller) return;
      const { svg, zoom, nodes, width, height } = controller;
      camera(svg, zoom, zoom.transform, fitTransform(nodes, width, height), 450);
    },
    focusNode(nodeId) {
      const controller = graphControllerRef.current;
      if (!controller) return;
      const { svg, zoom, nodes, width, height } = controller;
      const node = nodes.find((item) => item.id === nodeId);
      if (!node) return;
      const currentZoom = d3.zoomTransform(svg.node()).k;
      const scale = Math.min(3, Math.max(1.6, currentZoom));
      const x = node.x ?? width / 2;
      const y = node.y ?? height / 2;
      const transform = d3.zoomIdentity
        .translate(width / 2 - x * scale, height / 2 - y * scale)
        .scale(scale);
      camera(svg, zoom, zoom.transform, transform, 450);
    }
  }), []);



  return (
    <svg
      ref={svgRef}
      className="connection-graph-svg"
      aria-hidden="true"
      focusable="false"
    />
  );
});
export default ConnectionGraph;
