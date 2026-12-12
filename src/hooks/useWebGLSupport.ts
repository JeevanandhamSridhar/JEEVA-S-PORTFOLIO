import { useEffect, useState } from 'react';

export interface WebGLCapabilities {
  supported: boolean;
  isCompactViewport: boolean;
  shouldUseLightweightFallback: boolean;
}

/**
 * Checks whether WebGL is available and whether the device viewport/hardware
 * warrants a lightweight visual fallback instead of heavy real-time shaders.
 */
export function useWebGLSupport(): WebGLCapabilities {
  const [capabilities, setCapabilities] = useState<WebGLCapabilities>({
    supported: true,
    isCompactViewport: false,
    shouldUseLightweightFallback: false,
  });

  useEffect(() => {
    const checkCapabilities = () => {
      const isCompact = window.innerWidth < 768;
      let webglOk = false;

      try {
        const canvas = document.createElement('canvas');
        const gl =
          canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl');
        webglOk = Boolean(gl);
      } catch {
        webglOk = false;
      }

      const lowConcurrency =
        typeof navigator !== 'undefined' &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 2;

      setCapabilities({
        supported: webglOk,
        isCompactViewport: isCompact,
        shouldUseLightweightFallback: !webglOk || (isCompact && lowConcurrency),
      });
    };

    checkCapabilities();
    window.addEventListener('resize', checkCapabilities);
    return () => window.removeEventListener('resize', checkCapabilities);
  }, []);

  return capabilities;
}
