import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const CARD_WIDTH = 174;
const ROW_HEIGHT = 190;
const OVERSCAN = 3;

export function useVirtualGrid(items) {
  const scrollerRef = useRef(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0, top: 0 });

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    const updateSize = () => setViewport(v => ({
      ...v, width: node.clientWidth, height: node.clientHeight, top: node.scrollTop
    }));
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const onScroll = useCallback((event) => {
    const node = event.currentTarget;
    setViewport(v => v.top === node.scrollTop ? v : { ...v, top: node.scrollTop });
  }, []);

  const columns = Math.max(1, Math.floor((viewport.width + 12) / (CARD_WIDTH + 12)));
  const totalRows = Math.ceil(items.length / columns);
  const firstRow = Math.max(0, Math.floor(viewport.top / ROW_HEIGHT) - OVERSCAN);
  const visibleRows = Math.ceil(viewport.height / ROW_HEIGHT) + OVERSCAN * 2;
  const lastRow = Math.min(totalRows, firstRow + visibleRows);
  const startIndex = firstRow * columns;
  const endIndex = Math.min(items.length, lastRow * columns);
  const visibleItems = useMemo(
    () => items.slice(startIndex, endIndex).map((item, offset) => ({
      ...item, index: startIndex + offset
    })),
    [items, startIndex, endIndex]
  );

  return {
    scrollerRef, onScroll, columns, totalHeight: totalRows * ROW_HEIGHT,
    offsetY: firstRow * ROW_HEIGHT, visibleItems
  };
}