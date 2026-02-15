export const cloudData = [{ lat: 0, lng: 0, alt: 0.04 }];

export const celestialBodies = [
  // ⭐ STARS
  { id: 'sun', name: 'The Sun', category: 'Stars', lat: 0, lng: 180, altitude: 80, texture: '//unpkg.com/three-globe/example/img/solar-system/sun.jpg', description: 'A G-type main-sequence star at the center of our system.', details: { mass: "1.989 × 10^30 kg", distance: "0 km" } },
  { id: 'sirius', name: 'Sirius A', category: 'Stars', lat: -16, lng: 100, altitude: 70, texture: '//unpkg.com/three-globe/example/img/solar-system/sun.jpg', description: 'The brightest star in the night sky, located in Canis Major.', details: { mass: "2.02 Solar M", distance: "8.6 Light Years" } },
  
  // 🪐 PLANETS
  { id: 'mercury', name: 'Mercury', category: 'Planets', lat: 15, lng: 150, altitude: 10, texture: '//unpkg.com/three-globe/example/img/solar-system/mercury.jpg', description: 'Smallest planet and closest to the Sun.', details: { mass: "3.285 × 10^23 kg", distance: "57.9M km" } },
  { id: 'venus', name: 'Venus', category: 'Planets', lat: -10, lng: 120, altitude: 12, texture: '//unpkg.com/three-globe/example/img/solar-system/venus.jpg', description: 'Earth’s toxic twin with a runaway greenhouse effect.', details: { mass: "4.867 × 10^24 kg", distance: "108.2M km" } },
  { id: 'earth', name: 'Earth', category: 'Planets', lat: 0, lng: 0, altitude: 2.5, texture: '//unpkg.com/three-globe/example/img/earth-blue-marble.jpg', description: 'Our home, currently hosting the Astropedia terminal.', details: { mass: "5.972 × 10^24 kg", distance: "0 km" } },
  { id: 'mars', name: 'Mars', category: 'Planets', lat: -20, lng: -120, altitude: 6, texture: '//unpkg.com/three-globe/example/img/solar-system/mars.jpg', description: 'The Red Planet, primary target for human colonization.', details: { mass: "6.39 × 10^23 kg", distance: "227.9M km" } },
  { id: 'jupiter', name: 'Jupiter', category: 'Planets', lat: 25, lng: -80, altitude: 25, texture: '//unpkg.com/three-globe/example/img/solar-system/jupiter.jpg', description: 'Gas giant and the largest planet in our system.', details: { mass: "1.898 × 10^27 kg", distance: "778.5M km" } },
  { id: 'saturn', name: 'Saturn', category: 'Planets', lat: -15, lng: -30, altitude: 30, texture: '//unpkg.com/three-globe/example/img/solar-system/saturn.jpg', description: 'Known for its spectacular icy ring system.', details: { mass: "5.683 × 10^26 kg", distance: "1.4B km" } },
  { id: 'uranus', name: 'Uranus', category: 'Planets', lat: 40, lng: 10, altitude: 22, texture: '//unpkg.com/three-globe/example/img/solar-system/uranus.jpg', description: 'Ice giant with a unique 98-degree axial tilt.', details: { mass: "8.681 × 10^25 kg", distance: "2.8B km" } },
  { id: 'neptune', name: 'Neptune', category: 'Planets', lat: -30, lng: 60, altitude: 24, texture: '//unpkg.com/three-globe/example/img/solar-system/neptune.jpg', description: 'The most distant planet with supersonic winds.', details: { mass: "1.024 × 10^26 kg", distance: "4.5B km" } },

  // 🌙 MOONS
  { id: 'moon', name: 'The Moon', category: 'Moons', lat: 10, lng: 45, altitude: 1.8, texture: '//unpkg.com/three-globe/example/img/solar-system/moon.jpg', description: 'Earth\'s only natural satellite.', details: { mass: "7.347 × 10^22 kg", distance: "384,400 km" } },
  { id: 'europa', name: 'Europa', category: 'Moons', lat: 20, lng: -85, altitude: 2.2, texture: '//unpkg.com/three-globe/example/img/solar-system/moon.jpg', description: 'Jupiter\'s icy moon, hiding a subsurface ocean.', details: { mass: "4.8 × 10^22 kg", distance: "670,900 km" } },
  { id: 'ganymede', name: 'Ganymede', category: 'Moons', lat: 22, lng: -90, altitude: 2.5, texture: '//unpkg.com/three-globe/example/img/solar-system/moon.jpg', description: 'The largest moon in the solar system, even bigger than Mercury.', details: { mass: "1.48 × 10^23 kg", distance: "1.07M km" } },

  // 🛰️ ARTIFICIAL
  { id: 'iss', name: 'ISS', category: 'Artificial', lat: 0, lng: 0, altitude: 0.4, texture: '//unpkg.com/three-globe/example/img/earth-night.jpg', description: 'Modular space station in low Earth orbit.', details: { mass: "450k kg", distance: "408 km" } },
  { id: 'hubble', name: 'Hubble', category: 'Artificial', lat: 10, lng: 20, altitude: 0.5, texture: '//unpkg.com/three-globe/example/img/earth-night.jpg', description: 'The space telescope that revolutionized astronomy.', details: { mass: "11k kg", distance: "547 km" } },
  // ☄️ OTHER
  { id: 'pluto', name: 'Pluto', category: 'Other', lat: -45, lng: 100, altitude: 5, texture: '//unpkg.com/three-globe/example/img/solar-system/mercury.jpg', description: 'A beloved dwarf planet in the Kuiper belt.', details: { mass: "1.3 × 10^22 kg", distance: "5.9B km" } },
  { id: 'halley', name: 'Halley\'s Comet', category: 'Other', lat: -30, lng: 200, altitude: 45, texture: '//unpkg.com/three-globe/example/img/solar-system/mercury.jpg', description: 'The most famous periodic comet, returning every 76 years.', details: { mass: "2.2 × 10^14 kg", distance: "Varies" } }
];