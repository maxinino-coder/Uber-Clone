import { useFetch } from '@/lib/fetch';
import { calculateDriverTimes, calculateRegion, generateMarkersFromData } from '@/lib/map';
import { useDriverStore, useLocationStore } from '@/store';
import { Driver, MarkerData } from '@/types/type';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';



const Map = () => {
  const {
     userLatitude,
      userLongitude,
      destinationLatitude,
      destinationLongitude
  } = useLocationStore();
  const { selectedDriver, setDrivers } = useDriverStore();
   const [markers, setMarkers] = useState<MarkerData[]>([]);
    
  const region = calculateRegion({
    userLatitude,
      userLongitude,
      destinationLatitude,
      destinationLongitude
  });
  const { data: drivers, loading, error } = useFetch<Driver[]>("/driver");


   useEffect(() => {
    if (Array.isArray(drivers)) {
      if (!userLatitude || !userLongitude) return;

      const newMarkers = generateMarkersFromData({
        data: drivers,
        userLatitude,
        userLongitude,
      });

      setMarkers(newMarkers);
    }
  }, [drivers,userLatitude, userLongitude]);

   useEffect(() => {
    if (
      markers.length > 0 &&
      destinationLatitude !== undefined &&
      destinationLongitude !== undefined
    ) {
      calculateDriverTimes({
        markers,
        userLatitude,
        userLongitude,
        destinationLatitude,
        destinationLongitude,
      }).then((drivers) => {
        setDrivers(drivers as MarkerData[]);
      });
    }
  }, [markers, destinationLatitude, destinationLongitude]);

  if (!userLatitude || !userLongitude)
  return (
    <View style={{ width: '100%', height: 300, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="small" color="#000" />
    </View>
  );

if (error)
  return (
    <View style={{ width: '100%', height: 300, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Error: {error}</Text>
    </View>
  );

return (
  <MapView
    provider={PROVIDER_DEFAULT}
    style={{ width: '100%', height: '100%', borderRadius: 16 }}
    tintColor='black'
    mapType='mutedStandard'
    showsPointsOfInterest={false}
    initialRegion={region}
    showsUserLocation={true}
    userInterfaceStyle='light'
  >      
  {markers.map((marker) => (
  <Marker
    key={marker.id}
    coordinate={{
      latitude: marker.latitude,
      longitude: marker.longitude,
    }}
    title={marker.title}
  />
))}
      {destinationLatitude && destinationLongitude && (
  <>
    <Marker
      key="destination"
      coordinate={{
        latitude: destinationLatitude,
        longitude: destinationLongitude,
      }}
      title="Destination"
    />
    <MapViewDirections
      origin={{
        latitude: userLatitude!,
        longitude: userLongitude!,
      }}
      destination={{
        latitude: destinationLatitude,
        longitude: destinationLongitude,
      }}
      apikey={process.env.EXPO_PUBLIC_GOOGLE_API_KEY!}
      strokeColor="#0286FF"
      strokeWidth={3}
    />
  </>
)}

      </MapView>
  );
};

export default Map;