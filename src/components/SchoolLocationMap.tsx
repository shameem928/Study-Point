import React, { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolContent';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
const SCHOOL_QUERY = 'Desu Wali Gali, Mahipalpur, New Delhi, India';

interface LatLngLiteral {
  lat: number;
  lng: number;
}

interface ResolvedSchoolPlace {
  location: LatLngLiteral;
  displayName: string;
  formattedAddress: string;
}

function SchoolPlaceLayer() {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const loadingStatus = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [placeInfo, setPlaceInfo] = useState<ResolvedSchoolPlace | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const hasRequestedRef = useRef(false);

  useEffect(() => {
    if (
      loadingStatus === APILoadingStatus.AUTH_FAILURE ||
      loadingStatus === APILoadingStatus.FAILED
    ) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [loadingStatus]);

  useEffect(() => {
    if (!map || !placesLib || hasRequestedRef.current) return;
    hasRequestedRef.current = true;

    let cancelled = false;

    const locateSchool = async () => {
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: SCHOOL_QUERY,
          fields: ['displayName', 'location', 'formattedAddress'],
          region: 'in',
          language: 'en',
          maxResultCount: 1,
        });

        if (cancelled || !places || places.length === 0) return;

        const first = places[0];
        if (!first.location) return;

        const coords: LatLngLiteral = {
          lat: first.location.lat(),
          lng: first.location.lng(),
        };

        setPlaceInfo({
          location: coords,
          displayName: SCHOOL_INFO.name + ' Play School',
          formattedAddress: first.formattedAddress || SCHOOL_INFO.address,
        });

        map.setCenter(coords);
        map.setZoom(16);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        if (
          message.includes('RESOURCE_EXHAUSTED') ||
          message.includes('429') ||
          message.includes('OVER_QUERY_LIMIT')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        console.warn('Could not locate school address via Places API:', err);
      }
    };

    void locateSchool();

    return () => {
      cancelled = true;
    };
  }, [map, placesLib]);

  if (!placeInfo) return null;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={placeInfo.location}
        title={placeInfo.displayName}
        onClick={() => setInfoOpen(true)}
      >
        <Pin
          background="#F97316"
          borderColor="#C2410C"
          glyphColor="#FFFFFF"
          scale={1.15}
        />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-slate-900">
            <p className="font-bold text-sm">{placeInfo.displayName}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              {placeInfo.formattedAddress}
            </p>
            <p className="text-xs text-sky-700 font-medium mt-1">
              Call: {SCHOOL_INFO.phone}
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function SchoolLocationMap() {
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    SCHOOL_QUERY
  )}`;

  if (!MAPS_API_KEY) {
    return (
      <div className="h-[340px] sm:h-[380px] w-full rounded-2xl border border-sky-200 bg-sky-50 flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-10 h-10 text-sky-600 mb-3" />
        <p className="font-semibold text-slate-900">{SCHOOL_INFO.name}</p>
        <p className="text-sm text-slate-600 mt-1 max-w-xs">{SCHOOL_INFO.address}</p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="h-[340px] sm:h-[380px] w-full rounded-2xl overflow-hidden border border-sky-200 shadow-sm bg-sky-50">
        <APIProvider
          apiKey={MAPS_API_KEY}
          libraries={['places', 'marker']}
          language="en"
          region="IN"
        >
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={{ lat: 20.5937, lng: 78.9629 }}
            defaultZoom={4}
            gestureHandling="cooperative"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            <SchoolPlaceLayer />
          </GoogleMap>
        </APIProvider>
      </div>
      <div className="flex items-center justify-between gap-4 text-xs text-slate-600 px-1">
        <span>{SCHOOL_INFO.address}</span>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sky-700 font-semibold hover:underline whitespace-nowrap shrink-0"
        >
          <span>Get Directions</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
