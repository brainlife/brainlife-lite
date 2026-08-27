/**
 * M (x,y) is move to (x,y)
 * L (x,y) is line to (x,y)
 * Q (cx,cy x,y) is start where the drawn line is, quadratic bezier drawn to (x,y) with elbow bent toward control point (cx,cy)
 * For example:
 * The path "M 0 0 L 200 200 Q 0 200 200 200" means move to (0,0) and then draw a line to (200,200)
 * and then draw a quadratic bezier curve to (200,200) bent toward (100,200).
 */
export function buildRoundedOrthogonalPath(points: { x: number; y: number }[], radius: number): string {
    if (points.length < 2) return '';
    if (points.length === 2) {
        return `M ${points[0].x},${points[0].y} L ${points[1].x},${points[1].y}`;
    }

    let path = `M ${points[0].x},${points[0].y}`;
    for (let index = 1; index < points.length - 1; index++) {
        const previous = points[index - 1];
        const current = points[index];
        const next = points[index + 1];
        const incomingX = current.x - previous.x;
        const incomingY = current.y - previous.y;
        const outgoingX = next.x - current.x;
        const outgoingY = next.y - current.y;
        const incomingLength = Math.hypot(incomingX, incomingY);
        const outgoingLength = Math.hypot(outgoingX, outgoingY);
        if (incomingLength < 1 || outgoingLength < 1) {
            path += ` L ${current.x},${current.y}`;
            continue;
        }
        const cornerRadius = Math.min(radius, incomingLength / 2, outgoingLength / 2);
        const beforeX = current.x - (incomingX / incomingLength) * cornerRadius;
        const beforeY = current.y - (incomingY / incomingLength) * cornerRadius;
        const afterX = current.x + (outgoingX / outgoingLength) * cornerRadius;
        const afterY = current.y + (outgoingY / outgoingLength) * cornerRadius;
        path += ` L ${beforeX},${beforeY} Q ${current.x},${current.y} ${afterX},${afterY}`;
    }
    const last = points[points.length - 1];
    path += ` L ${last.x},${last.y}`;
    return path;
}

/**
 * Elk's start and end points can be slightly different from the source and target given by reactflow. We
 * prefer reactflow's start/end points so that the lines connect correctly from node to node.
 */
export function buildOrthogonalPoints(
    sourceX: number,
    sourceY: number,
    targetX: number,
    targetY: number,
    bendPoints: { x: number; y: number }[]
): { x: number; y: number }[] {
    if (bendPoints.length === 0) {
        // create our own bendPoint which simply bends the line at the source and target midpoints
        return [
            { x: sourceX, y: sourceY },
            { x: sourceX + (targetX - sourceX) / 2, y: sourceY },
            { x: sourceX + (targetX - sourceX) / 2, y: targetY },
            { x: targetX, y: targetY },
        ];
    }
    return [{ x: sourceX, y: sourceY }, ...bendPoints, { x: targetX, y: targetY }];
}

/** Point at `ratio` (0–1) along the polyline — keeps labels on the drawn edge. */
export function pointAlongPolyline(points: { x: number; y: number }[], ratio: number): { x: number; y: number } {
    if (points.length === 0) return { x: 0, y: 0 };
    if (points.length === 1) return points[0];

    let totalLength = 0;
    const segmentLengths: number[] = [];
    for (let index = 0; index < points.length - 1; index++) {
        const length = Math.hypot(points[index + 1].x - points[index].x, points[index + 1].y - points[index].y);
        segmentLengths.push(length);
        totalLength += length;
    }
    if (totalLength < 1) return points[Math.floor(points.length / 2)];

    let remaining = totalLength * Math.min(1, Math.max(0, ratio));
    for (let index = 0; index < segmentLengths.length; index++) {
        const segmentLength = segmentLengths[index];
        if (remaining <= segmentLength || index === segmentLengths.length - 1) {
            const t = segmentLength < 1 ? 0 : remaining / segmentLength;
            return {
                x: points[index].x + (points[index + 1].x - points[index].x) * t,
                y: points[index].y + (points[index + 1].y - points[index].y) * t,
            };
        }
        remaining -= segmentLength;
    }
    return points[points.length - 1];
}
