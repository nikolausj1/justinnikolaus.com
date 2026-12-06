/* GLB inspection: parts are combined by material, not joints.
 * Do not rotate material buckets as though they were wings, wheels, or runners. */
export function registerFavorites(registerLanding) {
  "use strict";
  const colors = {
    grass: 0x76bd62,
    gold: 0xffd86c,
    cream: 0xfff1ce,
    blue: 0x83d9ef,
    red: 0xed657b,
  };
  function add(id, title, description, make) {
    registerLanding(id, {
      title,
      description,
      build(c) {
        const p = c.toy.position.clone(),
          r = c.toy.rotation.clone(),
          s = c.toy.scale.clone();
        const animate = make(c);
        return (t) => {
          c.toy.position.copy(p);
          c.toy.rotation.copy(r);
          c.toy.scale.copy(s);
          animate(t);
        };
      },
    });
  }
  function group(c) {
    const g = new c.THREE.Group();
    c.fx.add(g);
    return g;
  }
  function gift(c, color) {
    const g = group(c);
    c.box(0.22, 0.22, 0.22, color, g);
    c.box(0.045, 0.235, 0.235, colors.cream, g);
    c.box(0.235, 0.235, 0.045, colors.cream, g);
    return g;
  }
  function star(c, color, parent = c.fx) {
    const sh = new c.THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + Math.PI / 2,
        r = i % 2 ? 0.045 : 0.1;
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      i ? sh.lineTo(x, y) : sh.moveTo(x, y);
    }
    sh.closePath();
    return c.mesh(new c.THREE.ShapeGeometry(sh), color, parent);
  }
  function heart(c, color, parent = c.fx) {
    const sh = new c.THREE.Shape();
    sh.moveTo(0, -0.085);
    sh.bezierCurveTo(-0.18, 0.025, -0.08, 0.16, 0, 0.065);
    sh.bezierCurveTo(0.08, 0.16, 0.18, 0.025, 0, -0.085);
    return c.mesh(new c.THREE.ShapeGeometry(sh), color, parent);
  }
  function dots(c, count, color, size = 0.035) {
    return Array.from({ length: count }, () => c.ball(size, color));
  }
  function grow(c, t, start, duration = 0.3) {
    return c.clamp((t - start) / duration);
  }
  add(
    "mower-push",
    "Fresh stripes",
    "The push mower rolls forward and leaves two neatly cut stripes with grass clippings flying.",
    (c) => {
      const strips = [-0.22, 0.22].map((x) => {
        const m = c.box(0.19, 0.015, 1, colors.grass);
        m.position.set(x, 0.012, 0.28);
        return m;
      });
      const bits = dots(c, 14, colors.grass, 0.025);
      return (t) => {
        const q = grow(c, t, 0.15, 1.5);
        c.toy.position.z += 0.45 * q;
        strips.forEach((m) => {
          m.scale.z = Math.max(0.001, q);
          m.position.z = 0.1 + 0.4 * q;
        });
        bits.forEach((m, i) => {
          const u = c.clamp((t - 0.3 - i * 0.045) / 0.7);
          m.visible = u > 0 && u < 1;
          m.position.set(
            (i % 2 ? 1 : -1) * (0.2 + u * 0.35),
            0.08 + Math.sin(u * Math.PI) * 0.35,
            0.15 + q * 0.4 - u * 0.25,
          );
        });
      };
    },
  );
  add(
    "mower-rideon",
    "Tiny parade",
    "The riding mower weaves past a pop-up flower as a miniature checkered finish flag grows beside it.",
    (c) => {
      const flower = group(c);
      const stem = c.box(0.025, 0.3, 0.025, colors.grass, flower);
      stem.position.y = 0.15;
      for (let i = 0; i < 6; i++) {
        const p = c.ball(0.065, colors.gold, flower);
        p.position.set(
          Math.cos((i * Math.PI) / 3) * 0.09,
          0.34 + Math.sin((i * Math.PI) / 3) * 0.09,
          0,
        );
      }
      flower.position.x = -0.65;
      const flag = group(c);
      c.box(0.02, 0.65, 0.02, 0x777777, flag).position.y = 0.325;
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) {
          c.box(
            0.07,
            0.07,
            0.015,
            (i + j) % 2 ? 0xffffff : 0x384451,
            flag,
          ).position.set(0.045 + i * 0.07, 0.58 - j * 0.07, 0);
        }
      flag.position.x = 0.75;
      return (t) => {
        const q = grow(c, t, 0.2, 2);
        flower.scale.setScalar(Math.max(0.001, grow(c, t, 0.1)));
        flag.scale.setScalar(Math.max(0.001, grow(c, t, 1.6)));
        c.toy.position.x += Math.sin(q * Math.PI) * 0.3;
        c.toy.position.z += Math.sin(q * Math.PI * 2) * 0.2;
        c.toy.rotation.y += Math.sin(q * Math.PI) * 0.6;
      };
    },
  );
  add(
    "mower-robot",
    "Bee inspection",
    "The robot mower wiggles beside a pink flower while a tiny bee loops over its yellow shell.",
    (c) => {
      const bee = group(c);
      c.ball(0.07, colors.gold, bee);
      c.box(0.04, 0.13, 0.13, 0x343946, bee);
      [-1, 1].forEach((x) => {
        const w = c.ball(0.06, 0xe7faff, bee);
        w.scale.set(1, 0.3, 1.5);
        w.position.set(x * 0.07, 0.06, 0);
      });
      const f = group(c);
      c.box(0.025, 0.25, 0.025, colors.grass, f).position.y = 0.125;
      for (let i = 0; i < 5; i++) {
        const petal = c.ball(0.055, 0xf09ace, f);
        petal.position.set(
          Math.cos((i * Math.PI * 2) / 5) * 0.075,
          0.28 + Math.sin((i * Math.PI * 2) / 5) * 0.075,
          0,
        );
      }
      c.ball(0.04, colors.gold, f).position.set(0, 0.28, 0.025);
      f.position.set(0.65, 0, 0);
      return (t) => {
        const q = grow(c, t, 0.15, 2);
        bee.position.set(
          Math.cos(q * Math.PI * 3) * 0.5,
          0.7 + Math.sin(q * Math.PI * 2) * 0.15,
          Math.sin(q * Math.PI * 3) * 0.25,
        );
        bee.rotation.y = -q * Math.PI * 3;
        c.toy.rotation.y += Math.sin(t * 12) * 0.06 * Math.sin(q * Math.PI);
        f.scale.setScalar(Math.max(0.001, grow(c, t, 0.05, 0.4)));
      };
    },
  );
  add(
    "bow-woodland",
    "Leaf pennant",
    "A leaf-green pennant grows beside the woodland bow and flutters on a little wooden flagpole.",
    (c) => {
      const g = group(c);
      c.box(0.018, 0.65, 0.018, 0xc88a52, g).position.y = 0.325;
      const flag = c.box(0.35, 0.22, 0.02, 0x79bf87, g);
      flag.position.set(0.18, 0.52, 0);
      const leaf = c.ball(0.07, 0xe3f4ac, g);
      leaf.scale.set(0.6, 1, 0.2);
      leaf.position.set(0.18, 0.52, 0.025);
      g.position.set(0.55, 0, 0.2);
      return (t) => {
        const q = grow(c, t, 0.3, 0.65);
        g.scale.setScalar(Math.max(0.001, q));
        g.rotation.z = Math.sin(t * 9) * 0.08 * (1 - q * 0.6);
        flag.scale.x = Math.max(0.001, q);
      };
    },
  );
  add(
    "bow-comet",
    "Comet mobile",
    "A little golden star circles the comet bow and settles above its shooting-star badge.",
    (c) => {
      const s = star(c, colors.gold);
      const trail = dots(c, 9, colors.blue, 0.023);
      return (t) => {
        const q = grow(c, t, 0.15, 1.9),
          a = q * Math.PI * 3;
        s.position.set(
          Math.cos(a) * 0.65 * (1 - q),
          0.7 + Math.sin(a) * 0.3 + q * 0.5,
          0.2,
        );
        s.rotation.z = -a;
        trail.forEach((m, i) => {
          const u = Math.max(0, q - i * 0.025),
            b = u * Math.PI * 3;
          m.position.set(
            Math.cos(b) * 0.65 * (1 - u),
            0.7 + Math.sin(b) * 0.3 + u * 0.5,
            0.18,
          );
          m.scale.setScalar(1 - q * 0.7);
        });
      };
    },
  );
  add(
    "bow-candy",
    "Paper bullseye",
    "A folded paper target opens beside the candy bow, and a heart-shaped sticker appears at its center.",
    (c) => {
      const g = group(c);
      const stand = c.box(0.025, 0.5, 0.025, 0x9572b9);
      stand.position.set(0.6, 0.25, 0);
      const foot = c.box(0.3, 0.025, 0.2, 0x9572b9);
      foot.position.set(0.6, 0.015, 0);
      [0.28, 0.2, 0.12].forEach((r, i) => {
        const m = c.mesh(
          new c.THREE.CircleGeometry(r, 40),
          [0xfff3de, 0xed7195, 0xfff3de][i],
          g,
        );
        m.position.z = i * 0.005;
      });
      const heart = group(c);
      [-1, 1].forEach((x) =>
        c.ball(0.045, 0xe64f83, heart).position.set(x * 0.028, 0.025, 0),
      );
      const tip = c.box(0.07, 0.07, 0.02, 0xe64f83, heart);
      tip.rotation.z = Math.PI / 4;
      tip.position.y = -0.015;
      heart.position.set(0.6, 0.5, 0.025);
      g.position.set(0.6, 0.5, 0);
      return (t) => {
        g.scale.x = Math.max(0.001, grow(c, t, 0.1, 0.7));
        g.rotation.y = (1 - grow(c, t, 0.1, 0.7)) * 1.4;
        heart.scale.setScalar(Math.max(0.001, grow(c, t, 1, 0.25)));
      };
    },
  );
  add(
    "chicken-hen",
    "Rolling egg",
    "The hen gives a proud bob as an egg rolls out and wobbles to a stop.",
    (c) => {
      const egg = c.ball(0.12, colors.cream);
      egg.scale.set(0.8, 1.2, 0.8);
      return (t) => {
        const q = grow(c, t, 0.3, 1.6);
        egg.visible = t > 0.3;
        egg.position.set(
          0.1 + q * 0.65,
          0.13 + Math.sin(q * Math.PI * 4) * 0.03 * (1 - q),
          0.35,
        );
        egg.rotation.z = -q * 5;
        c.toy.rotation.z += Math.sin(t * 10) * 0.07 * (1 - q);
      };
    },
  );
  add(
    "chicken-chick",
    "First hatch",
    "The buttercup chick hops twice as two little eggshell cups spring open beside its feet.",
    (c) => {
      const shells = [-1, 1].map((x) => {
        const m = c.mesh(
          new c.THREE.SphereGeometry(
            0.16,
            20,
            12,
            0,
            Math.PI * 2,
            Math.PI / 2,
            Math.PI / 2,
          ),
          colors.cream,
        );
        m.position.set(x * 0.3, 0.16, 0.22);
        return m;
      });
      return (t) => {
        const q = grow(c, t, 0.1, 1.5);
        c.toy.position.y +=
          Math.abs(Math.sin(q * Math.PI * 2)) * 0.2 * (1 - q * 0.5);
        shells.forEach((m, i) => {
          m.rotation.z = (i ? 1 : -1) * q * 0.8;
          m.position.x = (i ? 1 : -1) * (0.22 + q * 0.22);
        });
      };
    },
  );
  add(
    "chicken-rooster",
    "Pocket sunrise",
    "The rooster tips proudly while a golden sun rises behind a fan of morning rays.",
    (c) => {
      const sun = c.ball(0.21, colors.gold);
      const rays = Array.from({ length: 9 }, (_, i) => {
        const m = c.box(0.025, 0.16, 0.025, colors.gold);
        return m;
      });
      return (t) => {
        const q = grow(c, t, 0.2, 1.4);
        sun.position.set(0, 0.15 + q * 0.95, -0.4);
        rays.forEach((m, i) => {
          const a = (i * Math.PI) / 4.5;
          m.position.set(
            Math.sin(a) * 0.35,
            sun.position.y + Math.cos(a) * 0.35,
            -0.4,
          );
          m.rotation.z = -a;
          m.scale.setScalar(q);
        });
        c.toy.rotation.x -= Math.sin(q * Math.PI) * 0.1;
      };
    },
  );
  add(
    "nuggets-classic",
    "Carton confetti",
    "A golden nugget pops above the carton, flips once, and showers crunchy crumbs as it drops back.",
    (c) => {
      const n = c.ball(0.13, 0xe1af62);
      n.scale.set(1.2, 0.8, 0.7);
      const crumbs = dots(c, 12, 0xe9c381, 0.02);
      return (t) => {
        const q = grow(c, t, 0.2, 1.6);
        n.visible = q > 0 && q < 1;
        n.position.set(0, c.height * 0.7 + Math.sin(q * Math.PI) * 0.55, 0.1);
        n.rotation.z = q * Math.PI * 2;
        crumbs.forEach((m, i) => {
          const u = grow(c, t, 0.5 + i * 0.025, 1);
          m.visible = u > 0 && u < 1;
          const a = i * 2.4;
          m.position.set(
            Math.cos(a) * u * 0.6,
            0.7 + Math.sin(u * Math.PI) * 0.3 - u * 0.6,
            Math.sin(a) * u * 0.4,
          );
        });
      };
    },
  );
  add(
    "nuggets-dino",
    "Tiny tracks",
    "A tiny nugget dinosaur waddles around the carton and leaves three pairs of golden footprints.",
    (c) => {
      const d = group(c);
      const body = c.ball(0.12, 0xe2b469, d);
      body.scale.set(1.6, 0.8, 0.7);
      c.ball(0.075, 0xe2b469, d).position.set(0.14, 0.13, 0);
      c.ball(0.013, 0x423b31, d).position.set(0.18, 0.15, 0.06);
      [-1, 1].forEach((x) =>
        c.box(0.04, 0.13, 0.05, 0xe2b469, d).position.set(x * 0.07, -0.1, 0),
      );
      const tracks = Array.from({ length: 6 }, (_, i) => {
        const m = c.ball(0.025, 0xc99850);
        m.scale.y = 0.2;
        m.position.set(-0.65 + i * 0.12, 0.01, 0.45 + (i % 2) * 0.08);
        return m;
      });
      return (t) => {
        const q = grow(c, t, 0.1, 2);
        d.position.set(
          -0.7 + q * 1.3,
          0.18 + Math.abs(Math.sin(q * 18)) * 0.035,
          0.4,
        );
        d.rotation.z = Math.sin(q * 18) * 0.08;
        tracks.forEach((m, i) => (m.visible = q > i / 7));
      };
    },
  );
  add(
    "nuggets-dip",
    "Saucy salute",
    "A toy nugget takes a gentle dip into a little BBQ cup and emerges wearing a glossy sauce cap.",
    (c) => {
      const cup = c.mesh(
        new c.THREE.CylinderGeometry(0.18, 0.13, 0.16, 24),
        colors.cream,
      );
      cup.position.set(0.5, 0.09, 0.25);
      const sauce = c.mesh(
        new c.THREE.CylinderGeometry(0.16, 0.16, 0.015, 24),
        0x713e29,
      );
      sauce.position.set(0.5, 0.177, 0.25);
      const n = group(c);
      const nug = c.ball(0.13, 0xe6b369, n);
      nug.scale.set(1, 0.8, 0.75);
      const cap = c.ball(0.115, 0x713e29, n);
      cap.scale.set(1, 0.35, 0.8);
      cap.position.y = -0.045;
      return (t) => {
        const q = grow(c, t, 0.2, 1.8);
        n.position.set(0.5, 0.42 - Math.sin(q * Math.PI) * 0.17, 0.25);
        n.rotation.z = q * 0.5;
        cap.visible = q > 0.5;
      };
    },
  );
  add(
    "eiffel-bronze",
    "Paris postcard",
    "A cream postcard unfolds behind the bronze tower and a tiny red heart stamps its corner.",
    (c) => {
      const card = c.box(1, 0.68, 0.025, colors.cream);
      card.position.set(0, 0.45, -0.35);
      const lines = [0, 1, 2].map((i) => {
        const l = c.box(0.26, 0.015, 0.02, 0xbaaa8e);
        l.position.set(0.28, 0.4 + i * 0.08, -0.33);
        return l;
      });
      const seal = heart(c, colors.red);
      seal.position.set(0.35, 0.66, -0.3);
      return (t) => {
        const q = grow(c, t, 0.2, 0.7);
        card.scale.y = Math.max(0.001, q);
        card.position.y = 0.11 + 0.34 * q;
        lines.forEach((l) => (l.visible = q > 0.9));
        seal.scale.setScalar(Math.max(0.001, grow(c, t, 1, 0.3)));
      };
    },
  );
  add(
    "eiffel-gold",
    "Spire halo",
    "A gold display halo climbs from the tower feet to its spire and bursts into five bright stars.",
    (c) => {
      const r = c.ring(0.38, 0.018, colors.gold);
      r.rotation.x = Math.PI / 2;
      const ss = Array.from({ length: 5 }, () => star(c, colors.gold));
      return (t) => {
        const q = grow(c, t, 0.1, 1.6);
        r.position.y = 0.08 + q * c.height;
        r.scale.setScalar(1 - q * 0.7);
        r.visible = q < 1;
        ss.forEach((m, i) => {
          const u = grow(c, t, 1.7, 0.65),
            a = (i * Math.PI * 2) / 5;
          m.visible = t > 1.7;
          m.position.set(
            Math.cos(a) * u * 0.5,
            c.height + Math.sin(a) * u * 0.3,
            0.1,
          );
          m.scale.setScalar(1 - u * 0.6);
        });
      };
    },
  );
  add(
    "eiffel-night",
    "Midnight sparkle",
    "Warm pinlights switch on from the bottom of the midnight tower to the tip, followed by a rotating summit beacon.",
    (c) => {
      const lights = Array.from({ length: 24 }, (_, i) => {
        const m = c.ball(0.025, colors.gold);
        const y = (i / 24) * c.height,
          r = 0.38 * (1 - i / 24) + 0.025;
        m.position.set((i % 2 ? 1 : -1) * r, y, 0.07);
        m.material.emissive.setHex(colors.gold);
        m.material.emissiveIntensity = 1;
        return m;
      });
      const beam = c.box(0.6, 0.025, 0.025, colors.cream);
      return (t) => {
        lights.forEach((m, i) => {
          m.visible = t > 0.15 + i * 0.055;
          m.scale.setScalar(0.8 + Math.sin(t * 12 + i) * 0.2);
        });
        beam.visible = t > 1.6;
        beam.scale.x = grow(c, t, 1.6, 0.3);
        beam.position.set(0, c.height, 0.02);
        beam.rotation.y = t * 3;
      };
    },
  );
  add(
    "whale-humpback",
    "Little fountain",
    "The humpback rocks gently and sends a twin spray of blue droplets from its blowhole.",
    (c) => {
      const ds = dots(c, 20, colors.blue, 0.035);
      return (t) => {
        const q = grow(c, t, 0.2, 1.8);
        c.toy.rotation.z += Math.sin(q * Math.PI * 2) * 0.06;
        ds.forEach((m, i) => {
          const u = grow(c, t, 0.25 + (i % 10) * 0.05, 1.05);
          m.visible = u > 0 && u < 1;
          const side = i < 10 ? -1 : 1;
          m.position.set(
            side * u * 0.42,
            c.height * 0.8 + Math.sin(u * Math.PI) * 0.55,
            0.05 + (i % 3) * 0.035,
          );
          m.scale.setScalar(1 - u * 0.65);
        });
      };
    },
  );
  add(
    "whale-orca",
    "Hoop encore",
    "The orca makes a tiny celebratory breach through a rising turquoise hoop and lands in a ripple.",
    (c) => {
      const hoop = c.ring(0.6, 0.035, 0x61cbbb);
      hoop.position.set(0, 0.6, 0.12);
      const ripple = c.ring(0.35, 0.02, colors.blue);
      ripple.rotation.x = Math.PI / 2;
      ripple.position.y = 0.015;
      return (t) => {
        const q = grow(c, t, 0.15, 1.8);
        c.toy.position.y += Math.sin(q * Math.PI) * 0.45;
        c.toy.rotation.z += Math.sin(q * Math.PI) * 0.22;
        hoop.scale.setScalar(Math.max(0.001, Math.sin(q * Math.PI) * 1.1));
        const u = grow(c, t, 1.7, 0.8);
        ripple.visible = u > 0;
        ripple.scale.setScalar(0.6 + u * 2);
      };
    },
  );
  add(
    "whale-beluga",
    "Bubble hello",
    "The beluga nods while three pearly bubbles rise above it and pop into a star.",
    (c) => {
      const bubbles = dots(c, 3, 0xc6edf1, 0.1);
      bubbles.forEach((m) => {
        m.material.transparent = true;
        m.material.opacity = 0.65;
      });
      const s = star(c, colors.gold);
      return (t) => {
        c.toy.rotation.x -= c.pulse(t, 0.2, 1.5) * 0.12;
        bubbles.forEach((m, i) => {
          const q = grow(c, t, 0.25 + i * 0.25, 0.65);
          m.position.set(
            -0.1 + i * 0.12,
            c.height * 0.7 + q * (0.35 + i * 0.2),
            0.25,
          );
          m.visible = q > 0 && t < 1.8;
          m.scale.setScalar(q);
        });
        s.position.set(0.1, c.height + 0.55, 0.2);
        s.visible = t >= 1.8;
        s.scale.setScalar(
          Math.max(0.001, Math.sin(grow(c, t, 1.8, 0.8) * Math.PI)),
        );
      };
    },
  );
  add(
    "sleigh-classic",
    "Runaway present",
    "A loose parcel rolls away from Santa’s sleigh, then hops back onto its load of presents.",
    (c) => {
      const p = gift(c, 0xa878cf);
      return (t) => {
        const q = grow(c, t, 0.15, 2);
        p.position.set(
          Math.sin(q * Math.PI) * 0.8,
          0.15 + Math.pow(q, 3) * 0.55 + Math.sin(q * Math.PI) * 0.15,
          0.25,
        );
        p.rotation.z = Math.sin(q * Math.PI) * 3;
        c.toy.rotation.z += c.pulse(t, 1.5, 0.7) * 0.08;
      };
    },
  );
  add(
    "sleigh-frost",
    "Snow globe drift",
    "The frosted sleigh rocks as a small flurry settles into a snowy ring around its silver runners.",
    (c) => {
      const flakes = dots(c, 30, 0xffffff, 0.025);
      const snow = c.ring(0.6, 0.055, 0xe1f5fa);
      snow.rotation.x = Math.PI / 2;
      snow.position.y = 0.04;
      return (t) => {
        const q = grow(c, t, 0.1, 2.5);
        flakes.forEach((m, i) => {
          const a = i * 2.399,
            r = 0.3 + (i % 5) * 0.1;
          m.position.set(
            Math.cos(a + q) * r,
            Math.max(0.05, 1.4 + (i % 4) * 0.15 - q * 1.8),
            Math.sin(a + q) * r,
          );
        });
        snow.scale.setScalar(Math.max(0.001, q));
        c.toy.rotation.z += Math.sin(q * Math.PI * 3) * 0.04 * (1 - q);
      };
    },
  );
  add(
    "sleigh-peppermint",
    "Candy rail ribbon",
    "A red-and-cream candy ribbon curls out behind the peppermint runners as the sleigh scoots forward.",
    (c) => {
      const tiles = Array.from({ length: 24 }, (_, i) =>
        c.box(0.09, 0.035, 0.09, i % 2 ? 0xffefde : 0xe45d70),
      );
      return (t) => {
        const q = grow(c, t, 0.1, 2);
        c.toy.position.x += q * 0.35;
        tiles.forEach((m, i) => {
          const u = i / 23,
            a = u * Math.PI * 2;
          m.visible = q > u;
          m.position.set(
            -0.2 - u * 0.8,
            0.045 + Math.sin(a) * 0.025,
            0.12 + Math.sin(a) * 0.18,
          );
          m.rotation.y = a;
        });
        c.toy.rotation.z += Math.sin(q * Math.PI) * 0.06;
      };
    },
  );
}
