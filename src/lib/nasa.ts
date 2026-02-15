export async function getSpaceEvents() {
  try {
    // Fetching natural events from NASA [cite: 76]
    const response = await fetch('https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=20');
    const data = await response.json();
    
    // Converting technical data into simplified explanations for non-experts [cite: 90, 108]
    return data.events.map((event: any) => ({
      id: event.id,
      title: event.title,
      // NASA gives [lng, lat], we need to map them correctly [cite: 83]
      lat: event.geometry[0].coordinates[1],
      lng: event.geometry[0].coordinates[0],
      label: event.categories[0].title,
      color: event.categories[0].title === 'Wildfires' ? 'red' : 'cyan'
    }));
  } catch (error) {
    console.error("NASA API Error:", error);
    return [];
  }
}

export async function getISSLocation() {
  try {
    const response = await fetch('http://api.open-notify.org/iss-now.json');
    const data = await response.json();
    return {
      lat: parseFloat(data.iss_position.latitude),
      lng: parseFloat(data.iss_position.longitude),
      label: 'International Space Station'
    };
  } catch (error) {
    return null;
  }
}