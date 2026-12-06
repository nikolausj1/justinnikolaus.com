export function registerOriginals(registerLanding) {
  'use strict';
  const TAU = Math.PI * 2;
  function register(id, title, description, make) {
    registerLanding(id, {
      title,
      description,
      build(ctx) {
        const { THREE, toy, fx } = ctx;
        const base = {
          p: toy.position.clone(),
          r: toy.rotation.clone(),
          s: toy.scale.clone(),
        };
        const update = make(ctx);
        return (t) => {
          toy.position.copy(base.p);
          toy.rotation.copy(base.r);
          toy.scale.copy(base.s);
          update(t);
        };
      },
    });
  }
  function disk(c, r, color, y = 0.02) {
    const m = c.mesh(new c.THREE.CylinderGeometry(r, r, 0.025, 48), color);
    m.position.y = y;
    return m;
  }
  function rod(c, a, b, r, color, parent = c.fx) {
    const v = new c.THREE.Vector3(...b).sub(new c.THREE.Vector3(...a));
    const m = c.mesh(
      new c.THREE.CylinderGeometry(r, r, v.length(), 10),
      color,
      parent,
    );
    m.position.set(...a).addScaledVector(v, 0.5);
    m.quaternion.setFromUnitVectors(
      new c.THREE.Vector3(0, 1, 0),
      v.normalize(),
    );
    return m;
  }
  function star(c, size, color) {
    const g = new c.THREE.Group();
    c.fx.add(g);
    for (let i = 0; i < 4; i++) {
      const m = c.box(size * 0.16, size, size * 0.12, color, g);
      m.rotation.z = (i * Math.PI) / 4;
    }
    return g;
  }
  function bubbles(c, n, color) {
    return Array.from({ length: n }, (_, i) => {
      const m = c.ball(0.035 + (i % 3) * 0.012, color);
      return m;
    });
  }
  register(
    'snitch',
    'Catch me if you can',
    'The snitch darts through three golden hoops before settling with an excited quiver.',
    (c) => {
      const centers = [
        [-0.65, 0.5, 0.1],
        [0, 0.85, -0.1],
        [0.65, 0.5, 0.1],
      ];
      const hoops = centers.map((p) => {
        let m = c.ring(0.34, 0.028, '#FFD66B');
        m.rotation.y = 1.03;
        m.position.set(...p);
        return m;
      });
      return (t) => {
        const q = c.clamp(t / 2.5),
          u = q * 4;
        let x, y, z;
        if (u < 1) {
          x = -0.65 * u;
          y = 0.5 * u;
          z = 0.1 * u;
        } else if (u < 3) {
          let segment = Math.min(1, Math.floor(u - 1)),
            k = u - 1 - segment,
            a = centers[segment],
            b = centers[segment + 1];
          x = a[0] + (b[0] - a[0]) * k;
          y = a[1] + (b[1] - a[1]) * k;
          z = a[2] + (b[2] - a[2]) * k;
        } else {
          let k = u - 3;
          x = 0.65 * (1 - k);
          y = 0.5 * (1 - k);
          z = 0.1 * (1 - k);
        }
        c.toy.position.set(x, y, z);
        c.toy.scale.setScalar(1 - 0.45 * c.THREE.MathUtils.smoothstep(Math.min(u, 4 - u), 0, .65));
        c.toy.rotation.z = Math.sin(t * 25) * 0.1 * (1 - q);
        hoops.forEach((m, i) =>
          m.material.emissive.setScalar(c.pulse(t, 0.5 + i * 0.6, 0.6) * 0.35),
        );
      };
    },
  );
  register(
    'wand',
    'Little ocean summons',
    'The trident rises and conducts three curling blue waves around its tips.',
    (c) => {
      const waves = [0, 1, 2].map((i) => {
        const m = c.ring(
          0.3 + i * 0.12,
          0.035,
          ['#42BDE5', '#8AE6FF', '#E7FAFF'][i],
        );
        m.rotation.x = -Math.PI / 2;
        return m;
      });
      return (t) => {
        const p = c.pulse(t, 0.1, 2.5);
        c.toy.position.y = p * 0.48;
        c.toy.rotation.z = (p * Math.PI) / 2;
        waves.forEach((m, i) => {
          m.position.set(
            Math.sin(t * 3 + i) * 0.12,
            0.08 + p * (0.75 + i * 0.14),
            0,
          );
          m.scale.setScalar(0.3 + p);
          m.visible = p > 0;
        });
      };
    },
  );
  register(
    'hat',
    'Owl post',
    'The owl hops onto a parcel while a tiny sealed letter glides down beside it.',
    (c) => {
      const parcel = c.box(0.6, 0.25, 0.4, '#B58B62');
      parcel.position.set(0.65, 0.125, 0);
      const ribbon = c.box(0.065, 0.26, 0.41, '#B62D48');
      ribbon.position.copy(parcel.position);
      const letter = c.box(0.32, 0.2, 0.025, '#FFF6DB');
      const seal = c.ball(0.04, '#B62D48');
      return (t) => {
        let q = c.clamp(t / 1.6);
        c.toy.position.set(
          0.65 * q,
          Math.sin(q * Math.PI) * 0.55 + 0.25 * q,
          0,
        );
        c.toy.rotation.z = Math.sin(t * 12) * 0.08 * (1 - q);
        letter.position.set(
          -0.5 + 0.12 * Math.sin(t * 3),
          0.08 + (1 - q) * 1.3,
          0.3,
        );
        letter.rotation.z = 0.2 * Math.sin(t * 4);
        seal.position
          .copy(letter.position)
          .add(new c.THREE.Vector3(0, 0, 0.03));
      };
    },
  );
  register(
    'dumpling',
    'Bamboo bounce',
    'A bamboo steamer opens as the happy dumpling bounces and sends up curling steam.',
    (c) => {
      const tray = disk(c, 0.75, '#CB9D5F', 0.04);
      const lid = disk(c, 0.76, '#E2BB79', 0.12);
      const steam = bubbles(c, 9, '#F7FCFF');
      return (t) => {
        const p = c.pulse(t, 0.1, 2.6);
        lid.position.set(-p * 0.9, 0.12 + p * 0.8, -p * 0.3);
        lid.rotation.z = p * 0.9;
        c.toy.position.y = 0.08 + Math.abs(Math.sin(t * 7)) * 0.22 * p;
        steam.forEach((m, i) => {
          const q = (t * 0.5 + i / 9) % 1;
          m.position.set(Math.sin(i * 4 + q * 3) * 0.45, 0.3 + q * 0.9, -0.25);
          m.scale.setScalar(Math.sin(q * Math.PI));
        });
      };
    },
  );
  register(
    'angry-dumpling',
    'Spicy stomp',
    'The angry dumpling stamps twice while its chopsticks rock and red peppers shake.',
    (c) => {
      const sticks = [-1, 1].map((s) =>
        rod(
          c,
          [s * 0.65, 0.05, -0.1],
          [s * 0.65, 0.05, 0.75],
          0.025,
          '#A65D38',
        ),
      );
      const peppers = [-1, 1].map((s) => {
        let m = c.ball(0.085, '#FF4539');
        m.scale.set(1, 2, 1);
        m.position.set(s * 0.65, 0.15, 0.1);
        return m;
      });
      return (t) => {
        const p = c.pulse(t, 0.1, 1.1) + c.pulse(t, 1.3, 1.1);
        c.toy.position.y = p * 0.22;
        c.toy.rotation.z = Math.sin(t * 16) * p * 0.12;
        sticks.forEach((m, i) => {
          m.rotation.z = (i ? 1 : -1) * c.clamp(t / 1.8) * 0.55;
          m.position.y = 0.06 + p * 0.15;
        });
        peppers.forEach(
          (m, i) => (m.rotation.z = Math.sin(t * 12 + i) * p * 0.4),
        );
      };
    },
  );
  register(
    'soccer',
    'Tiny goal pop',
    'The ball rolls into a tiny goal, pushes its net backward, and rebounds with a winning hop.',
    (c) => {
      const net = new c.THREE.Group();
      c.fx.add(net);
      [-0.95, 0.95].forEach((x) =>
        rod(c, [x, 0, -0.8], [x, 1.6, -0.8], 0.035, '#FFFFFF'),
      );
      rod(c, [-0.95, 1.6, -0.8], [0.95, 1.6, -0.8], 0.035, '#FFFFFF');
      for (let i = 0; i < 8; i++)
        rod(
          c,
          [-0.95 + (i * 1.9) / 7, 0, -0.85],
          [-0.95 + (i * 1.9) / 7, 1.6, -0.85],
          0.008,
          '#B8DEE0',
          net,
        );
      for (let i = 0; i < 6; i++)
        rod(
          c,
          [-0.95, i * 0.32, -0.85],
          [0.95, i * 0.32, -0.85],
          0.008,
          '#B8DEE0',
          net,
        );
      return (t) => {
        let approach = c.clamp(t / 1.35),
          rebound = c.clamp((t - 1.35) / 1.2);
        c.toy.position.z = -0.72 * approach + 0.25 * rebound;
        c.toy.position.y = c.pulse(t, 1.35, 1.2) * 0.24;
        c.toy.rotation.x = -approach * 2.3 + rebound * 0.8;
        net.position.z = -c.pulse(t, 1.15, 1.2) * 0.28;
      };
    },
  );
  register(
    'football',
    'Touchdown tumble',
    'The football spirals beneath bright lime uprights and lands after a celebratory arc.',
    (c) => {
      rod(c, [0, 0, -0.65], [0, 0.65, -0.65], 0.04, '#69BE28');
      rod(c, [-0.7, 0.65, -0.65], [0.7, 0.65, -0.65], 0.04, '#69BE28');
      [-0.7, 0.7].forEach((x) =>
        rod(c, [x, 0.65, -0.65], [x, 1.45, -0.65], 0.04, '#69BE28'),
      );
      return (t) => {
        let q = c.clamp(t / 2.2);
        c.toy.position.set(0, Math.sin(q * Math.PI) * 0.8, -q * 0.4);
        c.toy.rotation.x = q * TAU * 2;
        c.toy.rotation.z = Math.sin(q * Math.PI) * 0.3;
      };
    },
  );
  register(
    'switch',
    'Player two joins',
    'A miniature game world rises from the screen with two hopping player blocks and a flag.',
    (c) => {
      const players = [-1, 1].map((s, i) => {
        let m = c.box(0.16, 0.2, 0.16, i ? '#FF637D' : '#28C9ED');
        m.position.x = s * 0.3;
        return m;
      });
      const pole = rod(
        c,
        [0.55, 0.1, -0.15],
        [0.55, 1, -0.15],
        0.015,
        '#FFF7D1',
      );
      const flag = c.box(0.25, 0.15, 0.025, '#FFD659');
      flag.position.set(0.67, 0.9, -0.15);
      return (t) => {
        const p = c.pulse(t, 0.1, 2.6);
        players.forEach((m, i) =>
          m.position.set(
            (i ? 1 : -1) * 0.3,
            0.18 + p * (0.25 + Math.abs(Math.sin(t * 7 + i)) * 0.35),
            0,
          ),
        );
        pole.scale.y = flag.scale.y = p;
        flag.position.y = 0.2 + p * 0.7;
        c.toy.rotation.z = Math.sin(t * 8) * p * 0.035;
      };
    },
  );
  register(
    'gold-card',
    'Pocket legend',
    'The gold card tilts as a little golden creature rises above it.',
    (c) => {
      const creature = new c.THREE.Group();
      c.fx.add(creature);
      const body = c.ball(0.17, '#FFE279', creature);
      [-1, 1].forEach((s) => {
        let ear = c.mesh(
          new c.THREE.ConeGeometry(0.055, 0.25, 8),
          '#FFE279',
          creature,
        );
        ear.position.set(s * 0.11, 0.2, 0);
        ear.rotation.z = -s * 0.3;
        let eye = c.ball(0.025, '#292339', creature);
        eye.position.set(s * 0.06, 0.04, 0.15);
      });
      return (t) => {
        const p = c.pulse(t, 0.15, 2.5);
        c.toy.rotation.x = -p * 0.5;
        creature.position.set(0, 0.25 + p * 0.8, -0.1);
        creature.scale.setScalar(p);
        creature.rotation.y = Math.sin(t * 3) * 0.3;
      };
    },
  );
  register(
    'drone',
    'Parcel patrol',
    'Four spinning rotor blades lift the drone and a tiny delivery parcel, then land them safely.',
    (c) => {
      const rotors = [
        [-0.5, -0.45],
        [-0.5, 0.45],
        [0.5, -0.45],
        [0.5, 0.45],
      ].map(([x, z]) => {
        let g = new c.THREE.Group();
        c.fx.add(g);
        g.position.set(x, 0.35, z);
        for (let i = 0; i < 2; i++) {
          let blade = c.box(0.36, 0.014, 0.035, '#A7F2FF', g);
          blade.rotation.y = (i * Math.PI) / 2;
        }
        return g;
      });
      const parcel = c.box(0.25, 0.2, 0.25, '#C49B69');
      return (t) => {
        const p = c.pulse(t, 0, 2.7);
        c.toy.position.y = p * 0.75;
        parcel.position.set(0, 0.1 + p * 0.75, 0);
        rotors.forEach((m, i) => {
          m.position.y = 0.35 + p * 0.75;
          m.rotation.y = t * 45 * (i % 2 ? 1 : -1);
        });
      };
    },
  );
  register(
    'duck-yellow',
    'Bathtime captain',
    'The yellow duck rocks through three spreading bath ripples with a tiny bobbing soap bar.',
    (c) => {
      const ripples = [0, 1, 2].map((i) => {
        const m = c.ring(0.4 + i * 0.2, 0.018, '#85DDF1');
        m.rotation.x = -Math.PI / 2;
        m.position.y = 0.025;
        return m;
      });
      const soap = c.box(0.28, 0.1, 0.18, '#F5C2E5');
      return (t) => {
        c.toy.position.y = Math.abs(Math.sin(t * 4)) * 0.08;
        c.toy.rotation.z = Math.sin(t * 5) * 0.12;
        ripples.forEach((m, i) =>
          m.scale.setScalar(0.7 + ((t * 0.4 + i * 0.3) % 1)),
        );
        soap.position.set(0.75, 0.08 + Math.sin(t * 4) * 0.04, 0.2);
        soap.rotation.y = t * 0.4;
      };
    },
  );
  register(
    'duck-rainbow',
    'Rainbow tail fan',
    'Seven bright rainbow feathers unfold into a grand fan behind the pink duck.',
    (c) => {
      const colors = [
        '#FF6A70',
        '#FFAE52',
        '#FFE66A',
        '#7FE59C',
        '#69D5F4',
        '#7F91FF',
        '#D58AF4',
      ];
      const feathers = colors.map((color) => {
        const g = new c.THREE.Group();
        c.fx.add(g);
        const m = c.box(0.13, 0.85, 0.04, color, g);
        m.position.y = 0.43;
        const tip = c.ball(0.065, color, g);
        tip.position.y = 0.85;
        g.position.set(0, 0.15, -0.35);
        return g;
      });
      return (t) => {
        const p = c.pulse(t, 0.05, 2.7);
        feathers.forEach((g, i) => {
          g.rotation.z = (i - 3) * 0.32 * p;
          g.scale.setScalar(p);
        });
        c.toy.rotation.z = Math.sin(t * 6) * p * 0.08;
      };
    },
  );
  register(
    'duck-galaxy',
    'Duck planetarium',
    'A ringed miniature planet and three stars orbit the galaxy duck as it slowly floats.',
    (c) => {
      const planet = c.ball(0.13, '#E7ACF4');
      const ring = c.ring(0.22, 0.025, '#FFD894');
      planet.add(ring);
      ring.rotation.x = 0.65;
      const stars = [0, 1, 2].map(() => star(c, 0.12, '#FFF1AB'));
      return (t) => {
        const p = c.pulse(t, 0, 2.8);
        c.toy.position.y = p * 0.25;
        c.toy.rotation.y = Math.sin(t) * 0.25;
        planet.position.set(
          Math.cos(t * 3) * 0.85,
          0.6 + Math.sin(t * 3) * 0.25,
          Math.sin(t * 3) * 0.65,
        );
        stars.forEach((m, i) => {
          let a = t * 2 + (i * TAU) / 3;
          m.position.set(
            Math.cos(a) * 0.8,
            0.7 + Math.sin(a * 2) * 0.25,
            Math.sin(a) * 0.6,
          );
          m.rotation.z = a;
          m.scale.setScalar(p);
        });
      };
    },
  );
  register(
    'duck-ninja',
    'Smoke dojo',
    'The ninja duck vanishes into rolling smoke then reappears beside a wooden practice target.',
    (c) => {
      const smoke = bubbles(c, 12, '#AAAFC2');
      const target = disk(c, 0.22, '#AF8156', 0.2);
      target.rotation.x = Math.PI / 2;
      target.position.set(0.8, 0.4, -0.2);
      const blade = c.box(0.34, 0.035, 0.08, '#D8E6F1');
      return (t) => {
        const p = c.pulse(t, 0.3, 1.3);
        c.toy.scale.setScalar(1 - p * 0.9);
        c.toy.position.x = c.clamp((t - 1.2) / 0.5) * 0.3;
        smoke.forEach((m, i) => {
          let a = i * 2.4;
          m.position.set(
            Math.cos(a) * p * 0.65,
            0.12 + p * (0.2 + i * 0.035),
            Math.sin(a) * p * 0.45,
          );
          m.scale.setScalar(p * 3);
        });
        blade.position.set(-0.7 + c.clamp(t / 1.6) * 1.5, 0.4, -0.15);
        blade.rotation.z = t * 12;
        blade.visible = t < 1.6;
      };
    },
  );
  register(
    'duck-seahawks',
    'Twelfth duck',
    'A lime foam finger waves while the Seahawks duck leads a tiny stadium cheer.',
    (c) => {
      const finger = new c.THREE.Group();
      c.fx.add(finger);
      const palm = c.box(0.2, 0.25, 0.08, '#69BE28', finger);
      const index = c.box(0.08, 0.3, 0.08, '#69BE28', finger);
      index.position.set(-0.06, 0.25, 0);
      finger.position.set(0.65, 0.25, 0.1);
      const crowd = Array.from({ length: 7 }, (_, i) => {
        const m = c.ball(0.07, i % 2 ? '#69BE28' : '#153554');
        m.position.set((i - 3) * 0.23, 0.09, -0.55);
        return m;
      });
      return (t) => {
        const p = c.pulse(t, 0, 2.8);
        c.toy.position.y = Math.abs(Math.sin(t * 7)) * 0.12 * p;
        finger.rotation.z = Math.sin(t * 6) * p * 0.3;
        crowd.forEach(
          (m, i) =>
            (m.position.y =
              0.09 + Math.max(0, Math.sin(t * 5 - i * 0.6)) * 0.28 * p),
        );
      };
    },
  );
  register(
    'duck-green',
    'Firefly pond',
    'The green duck wakes glowing fireflies that spiral up from lily pads.',
    (c) => {
      const pads = [
        [-0.65, 0.25],
        [0.65, -0.25],
        [-0.4, -0.5],
      ].map(([x, z]) => {
        const m = disk(c, 0.24, '#3B9D65');
        m.position.set(x, 0.03, z);
        return m;
      });
      const flies = bubbles(c, 9, '#DFFF79');
      return (t) => {
        const p = c.pulse(t, 0, 2.8);
        flies.forEach((m, i) => {
          const a = i * 2.4 + t * 2;
          m.position.set(
            Math.cos(a) * (0.35 + i * 0.04),
            0.2 + ((t * 0.4 + i * 0.11) % 1) * 0.8,
            Math.sin(a) * 0.6,
          );
          m.scale.setScalar(p * (0.7 + 0.3 * Math.sin(t * 9 + i)));
          m.material.emissive.set('#A1FF42');
          m.material.emissiveIntensity = 1;
        });
        c.toy.rotation.y = Math.sin(t * 2) * 0.18;
      };
    },
  );
  function drawing(c, kind) {
    const board = c.box(0.85, 0.64, 0.04, '#FFF7DF');
    board.position.set(0.67, 0.6, -0.35);
    const frame = c.box(0.94, 0.73, 0.03, '#DCA56E');
    frame.position.set(0.67, 0.6, -0.38);
    rod(c, [0.3, 0, -0.4], [0.45, 0.25, -0.38], 0.025, '#B98453');
    rod(c, [1.02, 0, -0.4], [0.87, 0.25, -0.38], 0.025, '#B98453');
    const strokes = [],
      paths = [];
    let color = kind === 'sun' ? '#FFAE34' : '#76B7F5';
    if (kind === 'sun') {
      for (let i = 0; i < 24; i++) {
        let a = (i * TAU) / 24,
          b = ((i + 1) * TAU) / 24;
        paths.push([
          [0.67 + Math.cos(a) * 0.13, 0.6 + Math.sin(a) * 0.13],
          [0.67 + Math.cos(b) * 0.13, 0.6 + Math.sin(b) * 0.13],
        ]);
      }
      for (let i = 0; i < 8; i++) {
        let a = (i * TAU) / 8;
        paths.push([
          [0.67 + Math.cos(a) * 0.18, 0.6 + Math.sin(a) * 0.18],
          [0.67 + Math.cos(a) * 0.25, 0.6 + Math.sin(a) * 0.25],
        ]);
      }
    } else {
      const pts = [
        [0.4, 0.39],
        [0.4, 0.65],
        [0.67, 0.86],
        [0.94, 0.65],
        [0.94, 0.39],
        [0.4, 0.39],
      ];
      for (let i = 1; i < pts.length; i++) paths.push([pts[i - 1], pts[i]]);
      paths.push(
        [
          [0.61, 0.39],
          [0.61, 0.57],
        ],
        [
          [0.61, 0.57],
          [0.73, 0.57],
        ],
        [
          [0.73, 0.57],
          [0.73, 0.39],
        ],
      );
    }
    paths.forEach(([a, b]) =>
      strokes.push(
        rod(c, [a[0], a[1], -0.31], [b[0], b[1], -0.31], 0.012, color),
      ),
    );
    const pencil = c.box(0.035, 0.3, 0.035, color);
    return (t) => {
      let q = c.clamp(t / 2.2),
        index = Math.min(paths.length - 1, Math.floor(q * paths.length)),
        local = q === 1 ? 1 : q * paths.length - index,
        [a, b] = paths[index];
      strokes.forEach((m, i) => (m.visible = i <= index));
      pencil.position.set(
        a[0] + (b[0] - a[0]) * local + 0.05,
        a[1] + (b[1] - a[1]) * local + 0.12,
        -0.25,
      );
      pencil.rotation.z = -0.4;
      c.toy.rotation.z = Math.sin(t * 7) * 0.08 * (1 - q);
    };
  }
  register(
    'pineapple',
    'Vinny draws sunshine',
    'Vinny’s pineapple draws a golden sunshine picture on a little family easel.',
    (c) => drawing(c, 'sun'),
  );
  register(
    'avocado',
    'Chase draws home',
    'Chase’s avocado draws a blue little house on a matching family easel.',
    (c) => drawing(c, 'house'),
  );
  register(
    'toilet',
    'Royal flush',
    'Vivid blue water and white spiral crests swirl inside the open bowl before one bubble floats over the rim.',
    (c) => {
      const T = c.THREE,
        water = c.mesh(new T.CircleGeometry(1, 48), '#079DDB');
      const bowlY = c.height * 0.706,
        centerZ = c.depth * 0.1,
        rx = c.width * 0.335,
        rz = c.depth * 0.285;
      water.rotation.x = -Math.PI / 2;
      water.position.set(0, bowlY, centerZ);
      water.scale.set(rx, rz, 1);
      water.material.emissive.set('#007AB5');
      water.material.emissiveIntensity = 0.35;
      const spirals = [0, 1, 2].map((i) => {
        const m = c.mesh(
          new T.TorusGeometry(1, 0.025, 8, 32, Math.PI * 0.95),
          i === 1 ? '#A6F7FF' : '#E7FDFF',
        );
        m.rotation.x = -Math.PI / 2;
        m.position.set(0, bowlY + 0.012 + i * 0.003, centerZ);
        return m;
      });
      const bubble = c.ball(0.075, '#3BCDF7');
      bubble.material.emissive.set('#119ED4');
      bubble.material.emissiveIntensity = 0.3;
      return (t) => {
        let p = c.pulse(t, 0.1, 2.6);
        spirals.forEach((m, i) => {
          m.rotation.z = -t * 6 + (i * TAU) / 3;
          let q = 0.32 + i * 0.24;
          m.scale.set(rx * q, rz * q, 1);
        });
        bubble.position.set(
          Math.sin(t * 3) * rx * 0.3,
          bowlY + 0.04 + p * 0.6,
          centerZ + 0.1,
        );
        bubble.scale.setScalar(p);
      };
    },
  );
  register(
    'capybara-burger',
    'Picnic nap',
    'The capybara burger settles on a picnic blanket as a pickle umbrella opens for its nap.',
    (c) => {
      const blanket = c.box(1.6, 0.025, 1.2, '#F29B9B');
      blanket.position.y = 0.014;
      for (let i = 0; i < 7; i++) {
        const line = c.box(0.035, 0.008, 1.2, '#FFF4DC');
        line.position.set((i - 3) * 0.22, 0.031, 0);
      }
      rod(c, [0.65, 0.03, -0.25], [0.65, 1.1, -0.25], 0.018, '#A5754F');
      const parasol = c.mesh(
        new c.THREE.ConeGeometry(0.45, 0.17, 24),
        '#93BD5D',
      );
      parasol.position.set(0.65, 1.1, -0.25);
      const z = [0, 1, 2].map(() => {
        const g = new c.THREE.Group();
        c.fx.add(g);
        [
          [0, 0.08, 0.16, 0.025],
          [0, -0.08, 0.16, 0.025],
          [0, 0, 0.18, 0.025],
        ].forEach(([x, y, w, h], i) => {
          let m = c.box(w, h, 0.025, '#758CA5', g);
          m.position.set(x, y, 0);
          if (i === 2) m.rotation.z = 0.75;
        });
        return g;
      });
      return (t) => {
        const p = c.clamp(t / 1.4);
        parasol.scale.set(p, 1, p);
        c.toy.rotation.z = -0.08 * p;
        c.toy.scale.y = 1 - 0.035 * Math.sin(t * 4);
        z.forEach((m, i) => {
          const q = (t * 0.35 + i * 0.33) % 1;
          m.position.set(-0.3 + q * 0.3, 0.6 + q * 0.7, 0.25);
          m.scale.setScalar(Math.sin(q * Math.PI) * 0.6);
        });
      };
    },
  );
}
