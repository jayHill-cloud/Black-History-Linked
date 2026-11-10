
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef
} from "react";
import * as d3 from "d3";
import "./ConnectionGraph.css";

const ConnectionGraph = forwardRef(function ConnectionGraph(
  { graph, onSelect, selected },
  ref
) {
  const svgRef = useRef(null);

  // Stores the active D3 zoom behavior and graph nodes.
  const graphControllerRef = useRef(null);

  useEffect(() => {
    if (!graph || !svgRef.current) return;

    const width = 1100;
    const height = 650;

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
            link.type === "event-issue" ? 175 : 130
          )
      )
      .force(
        "charge",
        d3.forceManyBody().strength(-320)
      )
      .force(
        "center",
        d3.forceCenter(width / 2, height / 2)
      )
      .force(
        "collision",
        d3.forceCollide().radius(65)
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
      .attr("stroke-width", 16)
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
      .attr("role", "button")
      .attr("tabindex", 0)
      .attr("aria-label", (node) =>
        `Explore ${node.title}`
      )
      .style("cursor", "pointer")
      .on("click", (event, node) => {
        event.stopPropagation();

        onSelect({
          kind: "node",
          ...node
        });
      })
      .on("keydown", (event, node) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();

          onSelect({
            kind: "node",
            ...node
          });
        }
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
    simulation.on("tick", () => {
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
    });

    return () => {
      simulation.stop();
      svg.interrupt();
      svg.on(".zoom", null);
      nodeElements.on(".drag", null);

      graphControllerRef.current = null;
    };
  }, [graph, onSelect]);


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

  }, [graph, selected]);


  // =============================================
  // GRAPH CAMERA CONTROLS
  // =============================================

  useImperativeHandle(ref, () => ({

    // ZOOM IN
    zoomIn() {
      const controller = graphControllerRef.current;
      if (!controller) return;

      const { svg, zoom } = controller;

      svg
        .transition()
        .duration(350)
        .call(zoom.scaleBy, 1.35);
    },

    // ZOOM OUT
    zoomOut() {
      const controller = graphControllerRef.current;
      if (!controller) return;

      const { svg, zoom } = controller;

      svg
        .transition()
        .duration(350)
        .call(zoom.scaleBy, 1 / 1.35);
    },

    // RESET VIEW / FIT THE NETWORK
    resetView() {
      const controller = graphControllerRef.current;
      if (!controller) return;

      const { svg, zoom, nodes, width, height } = controller;

      if (nodes.length === 0) {
        svg
          .transition()
          .duration(450)
          .call(zoom.transform, d3.zoomIdentity);
        return;
      }

      // Get current positions from the D3 simulation.
      const xValues = nodes.map((node) => node.x ?? width / 2);
      const yValues = nodes.map((node) => node.y ?? height / 2);

      const minX = Math.min(...xValues);
      const maxX = Math.max(...xValues);
      const minY = Math.min(...yValues);
      const maxY = Math.max(...yValues);

      // Add padding for circles and labels.
      const graphWidth = maxX - minX + 180;
      const graphHeight = maxY - minY + 140;

      const scale = Math.max(
        0.3,
        Math.min(
          2,
          (width - 80) / graphWidth,
          (height - 80) / graphHeight
        )
      );

      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      const transform = d3.zoomIdentity
        .translate(
          width / 2 - centerX * scale,
          height / 2 - centerY * scale
        )
        .scale(scale);

      svg
        .transition()
        .duration(550)
        .call(zoom.transform, transform);
    },

    // FIND AND FOCUS ON A PARTICULAR NODE
    focusNode(nodeId) {
      const controller = graphControllerRef.current;
      if (!controller) return;

      const { svg, zoom, nodes, width, height } = controller;

      const node = nodes.find(
        (item) => item.id === nodeId
      );

      if (!node) return;

      // Maintain existing magnification if already zoomed in.
      const currentZoom = d3.zoomTransform(svg.node()).k;
      const scale = Math.min(
        3,
        Math.max(1.6, currentZoom)
      );

      const x = node.x ?? width / 2;
      const y = node.y ?? height / 2;

      // Place the selected node in the center.
      const transform = d3.zoomIdentity
        .translate(
          width / 2 - x * scale,
          height / 2 - y * scale
        )
        .scale(scale);

      svg
        .transition()
        .duration(650)
        .call(zoom.transform, transform);
    }

  }), []);



  return (
    <svg
      ref={svgRef}
      className="connection-graph-svg"
      aria-label="Interactive graph of Black historical events and modern societal issues"
    />
  );
});
export default ConnectionGraph;
