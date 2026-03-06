import { useState, useEffect, useCallback } from 'react';

interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  region: string | null;
  loading: boolean;
  error: string | null;
  supported: boolean;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    city: null,
    region: null,
    loading: false,
    error: null,
    supported: typeof navigator !== 'undefined' && 'geolocation' in navigator,
  });

  const requestLocation = useCallback(() => {
    if (!state.supported) {
      setState(prev => ({ ...prev, error: 'Geolocalização não suportada' }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        // Try reverse geocoding
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=pt-BR`
          );
          const data = await response.json();
          
          setState({
            latitude,
            longitude,
            city: data.address?.city || data.address?.town || data.address?.municipality || null,
            region: data.address?.state || null,
            loading: false,
            error: null,
            supported: true,
          });
        } catch {
          setState({
            latitude,
            longitude,
            city: null,
            region: null,
            loading: false,
            error: null,
            supported: true,
          });
        }
      },
      (error) => {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.code === 1 ? 'Permissão negada' : 'Erro ao obter localização',
        }));
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
  }, [state.supported]);

  return { ...state, requestLocation };
}
