# Particle Life

A mesmerizing artificial life simulation where colored particles follow simple attraction and repulsion rules, creating complex emergent behaviors — from swirling galaxies to predator-prey chases to symbiotic clusters.

**[Live Demo](https://noontech-ops.github.io/particle-life/)**

## What is this?

Six types of colored particles each have random attraction or repulsion values toward every other type. These simple rules produce surprisingly lifelike behaviors:

- **Clustering** — particles that attract their own kind form colonies
- **Orbiting** — asymmetric attraction creates stable orbital patterns
- **Chasing chains** — A chases B, B chases C, C chases A
- **Symbiosis** — mutual attraction between two types creates bonded pairs
- **Predator-prey** — one type hunts while another flees

## Features

- **6 particle types** with random attraction/repulsion matrix
- **Spatial hashing** for efficient O(n) neighbor lookups at 60fps
- **Toroidal space** — particles wrap around edges seamlessly
- **Real-time controls** — friction, force range, strength, particle count
- **3 presets** — Ecosystem (food chain), Swarm (central attractor), Chaos (extreme forces)
- **Live attraction matrix** — hover to see exact force values between types
- **Rerandomize** — instantly change all rules for dramatically different behaviors
- Dark mode first with light mode support
- Mobile responsive with touch controls

## How it works

Each frame, every particle checks nearby neighbors (via spatial hash grid). For each neighbor within range, a force is applied:

```
force = attraction[myType][theirType] × (1 - distance/range)
```

This linear falloff means nearby particles feel strong forces that fade to zero at the range boundary. Friction dampens velocities each frame, preventing infinite acceleration.

The 6×6 attraction matrix is the DNA of the system. Rerandomize it and the entire world transforms — same particles, completely different behaviors.

## Tech

Static site — vanilla HTML, CSS, and JavaScript. No build step, no dependencies.

## License

MIT
