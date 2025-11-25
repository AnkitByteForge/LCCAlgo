import React, { useEffect, useRef } from 'react';
import { Node } from '../types';
import * as d3 from 'd3';

interface NetworkViewProps {
  nodes: Node[];
  currentLeader: string | null;
}

export const NetworkView: React.FC<NetworkViewProps> = ({ nodes, currentLeader }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.35;

    // Create links (network connections)
    const links = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        links.push({ source: i, target: j });
      }
    }

    // Draw links
    svg.selectAll('.link')
      .data(links)
      .enter()
      .append('line')
      .attr('class', 'link')
      .attr('x1', (_, i) => centerX + radius * Math.cos(2 * Math.PI * i / nodes.length - Math.PI / 2))
      .attr('y1', (_, i) => centerY + radius * Math.sin(2 * Math.PI * i / nodes.length - Math.PI / 2))
      .attr('x2', (_, i) => centerX + radius * Math.cos(2 * Math.PI * i / nodes.length - Math.PI / 2))
      .attr('y2', (_, i) => centerY + radius * Math.sin(2 * Math.PI * i / nodes.length - Math.PI / 2))
      .attr('stroke', '#45a29e')
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.3);

    // Draw nodes
    const nodeGroups = svg.selectAll('.node')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', (_, i) => 
        `translate(${centerX + radius * Math.cos(2 * Math.PI * i / nodes.length - Math.PI / 2)}, 
                   ${centerY + radius * Math.sin(2 * Math.PI * i / nodes.length - Math.PI / 2)})`
      );

    // Node circles
    nodeGroups.append('circle')
      .attr('r', 20)
      .attr('fill', (d) => d.isRealUser ? '#10b981' : '#3b82f6')
      .attr('stroke', (d) => d.id === currentLeader ? '#f59e0b' : '#6b7280')
      .attr('stroke-width', (d) => d.id === currentLeader ? 3 : 2)
      .style('filter', (d) => d.id === currentLeader ? 'drop-shadow(0 0 8px #f59e0b)' : 'none');

    // Node labels
    nodeGroups.append('text')
      .text((_, i) => i + 1)
      .attr('text-anchor', 'middle')
      .attr('dy', 5)
      .attr('fill', 'white')
      .attr('font-weight', 'bold')
      .attr('font-size', '12px');

    // Leader crown
    nodeGroups.filter(d => d.id === currentLeader)
      .append('text')
      .text('👑')
      .attr('text-anchor', 'middle')
      .attr('dy', -25)
      .attr('font-size', '16px');

  }, [nodes, currentLeader]);

  return (
    <div className="h-64 relative">
      <svg
        ref={svgRef}
        className="w-full h-full"
      />
      
      {/* Legend */}
      <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-sm rounded-lg p-3 text-xs">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span>Your Node</span>
        </div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span>Simulated Node</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 border-2 border-yellow-500 rounded-full"></div>
          <span>Current Leader</span>
        </div>
      </div>
    </div>
  );
};