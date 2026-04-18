import { useState, useEffect, useRef, useCallback } from 'react';

const ASSET_POS = { x: 400, y: 300 }; // Center of the map
const INTERCEPT_RANGE = 50;
const THREAT_SPAWN_RATE = 0.02;

export const useSimulation = () => {
  const [threats, setThreats] = useState([]);
  const [interceptors, setInterceptors] = useState([]);
  const [logs, setLogs] = useState([]);
  const [score, setScore] = useState({ intercepted: 0, breached: 0 });
  const [isPaused, setIsPaused] = useState(false);
  
  const requestRef = useRef();
  const lastTimeRef = useRef();

  const addLog = useCallback((msg, type = 'info') => {
    setLogs(prev => [{ id: Date.now(), msg, type, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 10));
  }, []);

  const spawnThreat = useCallback(() => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 400 + Math.random() * 100;
    const x = ASSET_POS.x + Math.cos(angle) * distance;
    const y = ASSET_POS.y + Math.sin(angle) * distance;
    
    // Higher speed = higher priority
    const speed = 0.5 + Math.random() * 1.5;
    const type = speed > 1.5 ? 'High-Velocity' : speed > 1.0 ? 'Standard' : 'Low-Profile';

    const newThreat = {
      id: `threat-${Date.now()}-${Math.random()}`,
      x,
      y,
      speed,
      type,
      priority: Math.floor(speed * 10),
      assigned: false
    };

    setThreats(prev => [...prev, newThreat]);
    addLog(`New ${type} UAS detected at ${Math.round(x)}, ${Math.round(y)}`, 'warning');
  }, [addLog]);

  const deployInterceptor = useCallback((threatId) => {
    setInterceptors(prev => [
      ...prev,
      {
        id: `int-${Date.now()}`,
        x: ASSET_POS.x,
        y: ASSET_POS.y,
        targetId: threatId,
        speed: 3.0
      }
    ]);
    setThreats(prev => prev.map(t => t.id === threatId ? { ...t, assigned: true } : t));
    addLog(`Agent deployed Interceptor-Beta for target ${threatId.slice(0, 8)}`, 'success');
  }, [addLog]);

  // AI Agent Logic Loop
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      // Prioritization Logic
      const unassigned = threats.filter(t => !t.assigned);
      if (unassigned.length > 0) {
        // Sort by priority (speed) and distance
        const bestTarget = unassigned.sort((a, b) => {
          const distA = Math.hypot(a.x - ASSET_POS.x, a.y - ASSET_POS.y);
          const distB = Math.hypot(b.x - ASSET_POS.x, b.y - ASSET_POS.y);
          return (b.priority / distB) - (a.priority / distA);
        })[0];

        if (bestTarget) {
          deployInterceptor(bestTarget.id);
        }
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [threats, isPaused, deployInterceptor]);

  const update = useCallback((time) => {
    if (lastTimeRef.current !== undefined && !isPaused) {
      if (Math.random() < THREAT_SPAWN_RATE) spawnThreat();

      setThreats(prev => {
        const next = prev.map(t => {
          const angle = Math.atan2(ASSET_POS.y - t.y, ASSET_POS.x - t.x);
          return {
            ...t,
            x: t.x + Math.cos(angle) * t.speed,
            y: t.y + Math.sin(angle) * t.speed
          };
        });

        // Check for breaches
        const breached = next.filter(t => Math.hypot(t.x - ASSET_POS.x, t.y - ASSET_POS.y) < 10);
        if (breached.length > 0) {
          setScore(s => ({ ...s, breached: s.breached + breached.length }));
          addLog(`BREACH: ${breached.length} UAS reached perimeter!`, 'critical');
        }

        return next.filter(t => Math.hypot(t.x - ASSET_POS.x, t.y - ASSET_POS.y) >= 10);
      });

      setInterceptors(prev => {
        const next = prev.map(i => {
          const target = threats.find(t => t.id === i.targetId);
          if (!target) return { ...i, destroyed: true };

          const angle = Math.atan2(target.y - i.y, target.x - i.x);
          return {
            ...i,
            x: i.x + Math.cos(angle) * i.speed,
            y: i.y + Math.sin(angle) * i.speed
          };
        });

        // Check for intercepts
        const active = next.filter(i => {
          const target = threats.find(t => t.id === i.targetId);
          if (!target) return false;
          const dist = Math.hypot(i.x - target.x, i.y - target.y);
          if (dist < 5) {
            setScore(s => ({ ...s, intercepted: s.intercepted + 1 }));
            setThreats(ts => ts.filter(t => t.id !== i.targetId));
            return false;
          }
          return true;
        });

        return active;
      });
    }
    lastTimeRef.current = time;
    requestRef.current = requestAnimationFrame(update);
  }, [isPaused, spawnThreat, threats, addLog]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current);
  }, [update]);

  return { threats, interceptors, logs, score, isPaused, setIsPaused, ASSET_POS };
};
