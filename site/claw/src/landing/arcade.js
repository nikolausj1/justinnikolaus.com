/* Absolute, seek-safe landing choreography. */
export function registerArcade(registerLanding) {
  'use strict';
  const entries = {
    robot: [
      [
        'mint',
        'Clockwork shuffle',
        'The winding robot shuffles left and right, then bows.',
      ],
      [
        'cobalt',
        'Robot moonwalk',
        'The robot slides backward on a tiny illuminated dance floor.',
      ],
      [
        'cherry',
        'Power pose',
        'The robot crouches, springs through a full turn, and lands in a shower of golden sparks.',
      ],
    ],
    dragon: [
      [
        'lilac',
        'Shy little hatchling',
        'The egg rocks, the dragon stretches up, then sneezes a shower of golden sparks.',
      ],
      [
        'ember',
        'First fire sneeze',
        'The hatchling takes a huge breath and sneezes three tumbling fire puffs.',
      ],
      [
        'tide',
        'Bubble hiccups',
        'The dragon peeks out and hiccups a rising chain of bubbles.',
      ],
    ],
    axolotl: [
      [
        'rose',
        'Plush puddle hug',
        'The plush squashes into a puddle, then pops up with floating pink bubbles.',
      ],
      [
        'mango',
        'Tail-chase tumble',
        'The axolotl chases its tail in a circle and flops happily forward.',
      ],
      [
        'lagoon',
        'Lagoon swim lesson',
        'The axolotl swims over three ripples and shakes off bright water drops.',
      ],
    ],
    doughnut: [
      [
        'strawberry',
        'Sprinkle trampoline',
        'The doughnut squishes flat, springs twice, and scatters candy sprinkles.',
      ],
      [
        'chocolate',
        'Bakery barrel roll',
        'The doughnut tips onto its edge and rolls a full circle.',
      ],
      [
        'blueberry',
        'Flying saucer snack',
        'The doughnut lifts over a tractor beam and spins like a tiny UFO.',
      ],
    ],
    planet: [
      [
        'saturn',
        'Ring toss orbit',
        'Three miniature moons weave around Saturn above its orbital rings.',
      ],
      [
        'jupiter',
        'Storm warning',
        'Jupiter spins within a stack of swirling cloud rings, then releases a bright golden burst.',
      ],
      [
        'neptune',
        'Deep space slingshot',
        'Neptune winds up and launches a little comet on a curved flyby.',
      ],
    ],
    truck: [
      [
        'tangerine',
        'Monster ramp jump',
        'The truck reverses onto a ramp, jumps its crest, and bounces on landing.',
      ],
      [
        'glacier',
        'Ice road slide',
        'The truck slides sideways over an icy patch and sprays snow behind it.',
      ],
      [
        'rally',
        'Winner doughnut',
        'The rally truck drives a tight victory doughnut around its checkered flag.',
      ],
    ],
    miniclaw: [
      [
        'duck',
        'Lucky duck pickup',
        'The little claw descends around its actual duck and lifts it inside the cabinet.',
      ],
      [
        'robot',
        'Robot rescue',
        'The cabinet claw lowers onto the real tin robot and carries it to the right inside the cabinet.',
      ],
      [
        'doughnut',
        'Sweet shop delivery',
        'The mini claw picks up its actual doughnut and drops it to the right inside its cabinet.',
      ],
    ],
    hermit: [
      [
        'shell',
        'Shell hide and seek',
        'The crab hunkers down beneath its shell, peeks left, and scuttles out with sea bubbles.',
      ],
      [
        'teacup',
        'Tea time parade',
        'The teacup crab circles a tiny saucer while three tea drops hop behind it.',
      ],
      [
        'castle',
        'King of the sand',
        'The sandcastle crab climbs a sand mound and raises a little royal flag.',
      ],
    ],
    skate: [
      [
        'cherry',
        'Toe-stop pirouette',
        'The cherry skate rolls forward, balances on its toe stop, and pirouettes.',
      ],
      [
        'lightning',
        'Lightning slalom',
        'The teal skate carves left and right between three miniature cones.',
      ],
      [
        'disco',
        'Disco four-wheel finale',
        'The purple skate spins beneath a disco ball as colored floor lights blink.',
      ],
    ],
    icepop: [
      [
        'watermelon',
        'Seed spit surprise',
        'The watermelon pop leans back and spits three oversized seeds into an arc.',
      ],
      [
        'creamsicle',
        'Vanilla swirl',
        'The creamsicle twirls above a growing spiral of vanilla cream.',
      ],
      [
        'rocket',
        'Frozen rocket launch',
        'The rocket pop counts down with three flashes and blasts up on a frosty exhaust plume.',
      ],
    ],
  };
  function build(c, f, v) {
    const { THREE: T, toy, model, fx, ball, box, ring, clamp, pulse } = c;
    const base = {
      p: toy.position.clone(),
      r: toy.rotation.clone(),
      s: toy.scale.clone(),
    };
    const smooth = (a, b) => {
      let x = clamp((a - b[0]) / (b[1] - b[0]));
      return x * x * (3 - 2 * x);
    };
    const progress = (t, a, b) => smooth(t, [a, b]);
    const particles = Array.from({ length: 12 }, (_, i) => {
      let p = ball(0.035, ['#FFD464', '#89E5EE', '#FF9ABC'][i % 3]);
      p.visible = false;
      return p;
    });
    function burst(t, start, color, mode = 0) {
      particles.forEach((p, i) => {
        let q = clamp((t - start) / 1.05),
          a = i * 2.399;
        p.visible = t > start && q < 1;
        p.material.color.set(color || ['#FFD464', '#89E5EE', '#FF9ABC'][i % 3]);
        p.position.set(
          Math.sin(a) * q * 0.8,
          0.75 + q * (mode ? 1.1 : 0.8) - q * q * (mode ? 0.1 : 0.8),
          Math.cos(a) * q * 0.45 + 0.2,
        );
        p.scale.setScalar((1 - q) * 1.8);
      });
    }
    const props = [];
    const add = (p, x, y, z) => {
      p.position.set(x, y, z);
      props.push(p);
      return p;
    };
    const hoops = [];
    if (['axolotl', 'planet', 'doughnut'].includes(f))
      for (let i = 0; i < 3; i++) {
        let p = add(
          ring(0.28 + i * 0.12, 0.018, '#B2E8F3'),
          0,
          0.025 + i * 0.008,
          0,
        );
        p.rotation.x = -Math.PI / 2;
        hoops.push(p);
      }
    let flag, stem, disco;
    if (f === 'robot' && v === 1) {
      for (let i = 0; i < 6; i++) {
        let p = add(
          box(0.3, 0.018, 0.3, ['#8EE8DB', '#FFD76E'][i % 2]),
          ((i % 3) - 1) * 0.32,
          0.012,
          Math.floor(i / 3) * 0.32 - 0.16,
        );
        p.material.emissive.copy(p.material.color);
        p.material.emissiveIntensity = 0.25;
      }
    }
    if (f === 'truck' || f === 'skate') {
      for (let i = 0; i < 3; i++)
        add(
          c.mesh(new T.ConeGeometry(0.075, 0.18, 12), '#FFAE5C'),
          (i - 1) * 0.62,
          0.09,
          -0.23,
        );
    }
    if (f === 'truck' && v === 0) {
      let ramp = add(box(0.66, 0.12, 0.48, '#99BCC6'), -0.5, 0.1, 0);
      ramp.rotation.z = 0.22;
    }
    if (f === 'truck' && v === 1) {
      let ice = add(box(1.7, 0.018, 0.85, '#BFEFFF'), 0, 0.012, 0);
      ice.material.transparent = true;
      ice.material.opacity = 0.65;
    }
    if ((f === 'truck' && v === 2) || (f === 'hermit' && v === 2)) {
      stem = add(box(0.018, 0.64, 0.018, '#E8C888'), 0.64, 0.32, -0.1);
      flag = add(
        box(0.24, 0.16, 0.012, v === 2 ? '#FFCF4A' : '#EEEEEE'),
        0.76,
        0.56,
        -0.1,
      );
    }
    if (f === 'skate' && v === 2) {
      disco = add(ball(0.16, '#C8D4FF'), 0, 1.9, 0);
      disco.material.metalness = 0.9;
      disco.material.roughness = 0.15;
      for (let i = 0; i < 6; i++) {
        let p = add(
          box(0.28, 0.01, 0.28, ['#FF7FBB', '#71E6DE', '#E5CF69'][i % 3]),
          ((i % 3) - 1) * 0.4,
          0.014,
          Math.floor(i / 3) * 0.4 - 0.2,
        );
      }
    }
    if (f === 'hermit' && v === 1) {
      let p = add(ring(0.65, 0.035, '#F5F1DF'), 0, 0.035, 0);
      p.rotation.x = -Math.PI / 2;
    }
    if (f === 'hermit' && v === 2) {
      let p = add(ball(0.48, '#DABC84'), 0, -0.31, 0);
      p.scale.y = 0.75;
    }
    // The cabinet's silver material contains the real internal claw and rails.
    // Separate upper interior triangles while retaining the imported mesh transform.
    let clawParts = [],
      inner = [];
    if (f === 'miniclaw') {
      model.updateMatrixWorld(true);
      const selected = ['duck', 'robot', 'doughnut'][v];
      model.traverse((n) => {
        if (!n.name.startsWith('miniclaw_' + selected) || !n.visible) return;
        let ancestor = n.parent;
        while (ancestor && ancestor !== model) {
          if (ancestor.name.startsWith('miniclaw_' + selected)) return;
          ancestor = ancestor.parent;
        }
        inner.push({ n, p: n.position.clone() });
      });
      const silver = [];
      model.traverse((n) => {
        if (n.isMesh && n.name.startsWith('miniclaw_shared_silver'))
          silver.push(n);
      });
      silver.forEach((n) => {
        let g = n.geometry.index
            ? n.geometry.toNonIndexed()
            : n.geometry.clone(),
          pos = g.attributes.position,
          keep = [],
          move = [];
        const inv = model.matrixWorld.clone().invert();
        let mat = inv.multiply(n.matrixWorld),
          pt = new T.Vector3();
        for (let i = 0; i < pos.count; i += 3) {
          pt.set(0, 0, 0);
          for (let k = 0; k < 3; k++) {
            let a = new T.Vector3()
              .fromBufferAttribute(pos, i + k)
              .applyMatrix4(mat);
            pt.add(a);
          }
          pt.multiplyScalar(1 / 3);
          let arr =
            Math.abs(pt.x) < 0.31 && pt.y > 1.36 && Math.abs(pt.z) < 0.32
              ? move
              : keep;
          arr.push(i, i + 1, i + 2);
        }
        if (!move.length) {
          g.dispose();
          return;
        }
        function subset(ids) {
          let out = new T.BufferGeometry();
          for (let key in g.attributes) {
            let a = g.attributes[key],
              data = [];
            ids.forEach((i) => {
              for (let k = 0; k < a.itemSize; k++)
                data.push(a.array[i * a.itemSize + k]);
            });
            out.setAttribute(
              key,
              new T.Float32BufferAttribute(data, a.itemSize),
            );
          }
          return out;
        }
        const previousGeometry = n.geometry;
        n.geometry = subset(keep);
        previousGeometry.dispose();
        let m = new T.Mesh(subset(move), n.material);
        m.position.copy(n.position);
        m.rotation.copy(n.rotation);
        m.scale.copy(n.scale);
        n.parent.add(m);
        clawParts.push({ n: m, p: m.position.clone() });
        g.dispose();
      });
    }
    return (t) => {
      toy.position.copy(base.p);
      toy.rotation.copy(base.r);
      toy.scale.copy(base.s);
      props.forEach((p) => (p.visible = true));
      particles.forEach((p) => (p.visible = false));
      const hop = pulse(t, 0.25, 1.3),
        late = pulse(t, 1.5, 1.1),
        a = progress(t, 0.2, 2.5);
      if (f === 'robot') {
        if (v === 0) {
          toy.position.x += Math.sin(t * 10) * 0.15 * hop;
          toy.rotation.z += Math.sin(t * 10) * 0.12 * hop;
          toy.rotation.x += late * 0.35;
        }
        if (v === 1) {
          toy.position.x += 0.5 * Math.sin(a * Math.PI * 2);
          toy.rotation.y += Math.PI * 2 * a;
          toy.position.y += Math.abs(Math.sin(t * 9)) * 0.07 * hop;
        }
        if (v === 2) {
          toy.scale.y *= 1 - 0.18 * pulse(t, 0.15, 0.5);
          toy.position.y += pulse(t, 0.7, 1) * 0.65;
          toy.rotation.y += progress(t, 0.7, 1.7) * Math.PI * 2;
          burst(t, 1.7, '#FFD65B');
        }
      }
      if (f === 'dragon') {
        toy.scale.y *=
          1 - 0.23 * pulse(t, 0.1, 0.6) + 0.12 * pulse(t, 0.7, 0.6);
        toy.rotation.x +=
          -0.18 * pulse(t, 0.65, 0.5) + 0.32 * pulse(t, 1.2, 0.35);
        toy.rotation.z += Math.sin(t * 9) * 0.06 * hop;
        burst(
          t,
          1.35,
          v === 0 ? '#FFE07D' : v === 1 ? '#FF8A3C' : '#A3EDFF',
          v === 2,
        );
        if (v === 1)
          particles.forEach((p, i) => {
            p.visible = p.visible && i < 3;
            p.scale.multiplyScalar(2.8);
            p.position.z += 0.35;
          });
        if (v === 2) particles.forEach((p) => (p.material.wireframe = true));
      }
      if (f === 'axolotl') {
        if (v === 0) {
          toy.scale.y *= 1 - 0.35 * hop;
          toy.scale.x *= 1 + 0.25 * hop;
          burst(t, 1.45, '#FF80B2', 1);
        }
        if (v === 1) {
          toy.rotation.y += a * Math.PI * 3;
          toy.rotation.z += late * 0.65;
          toy.position.x += Math.sin(a * Math.PI * 2) * 0.25;
        }
        if (v === 2) {
          toy.position.y += 0.18 + 0.12 * Math.sin(t * 7);
          toy.position.x += Math.sin(a * Math.PI * 2) * 0.45;
          toy.rotation.z += Math.cos(a * Math.PI * 2) * 0.2;
          burst(t, 1.4, '#77DDE4');
        }
      }
      if (f === 'doughnut') {
        if (v === 0) {
          toy.scale.y *= 1 - 0.35 * pulse(t, 0.1, 0.4);
          toy.position.y +=
            Math.abs(Math.sin(clamp((t - 0.4) / 1.7) * Math.PI * 2)) *
            0.55 *
            (1 - a * 0.5);
          burst(t, 1.4);
        }
        if (v === 1) {
          toy.rotation.x += (progress(t, 0.2, 0.65) * Math.PI) / 2;
          toy.rotation.z += a * Math.PI * 2;
          toy.position.x += Math.sin(a * Math.PI * 2) * 0.5;
          toy.position.z += Math.cos(a * Math.PI * 2) * 0.2;
        }
        if (v === 2) {
          toy.position.y += hop * 0.75;
          toy.rotation.y += a * Math.PI * 4;
          hoops.forEach((p, i) => {
            p.position.y = 0.05 + i * 0.17;
            p.scale.setScalar(0.8 + i * 0.35);
            p.visible = t > 0.4 && t < 2.2;
          });
        }
      }
      if (f === 'planet') {
        toy.rotation.y += a * Math.PI * (v === 1 ? 5 : 2);
        if (v === 0)
          particles.forEach((p, i) => {
            p.visible = i < 3;
            let ang = a * 9 + i * 2.1;
            p.position.set(
              Math.sin(ang) * 0.85,
              0.65 + Math.cos(ang) * 0.25,
              Math.cos(ang) * 0.6,
            );
            p.scale.setScalar(1.4);
          });
        if (v === 1) {
          burst(t, 1.5, '#FFF0A0');
          hoops.forEach((p, i) => {
            p.position.y = 0.35 + i * 0.2;
            p.rotation.z = t * 2 + i;
            p.scale.setScalar(1 - 0.2 * hop);
          });
        }
        if (v === 2)
          particles.forEach((p, i) => {
            p.visible = i < 8 && t > 0.4;
            let q = clamp((t - 0.4) / 2),
              s = q - i * 0.018;
            p.position.set(
              -0.95 + 1.9 * s,
              0.4 + Math.sin(s * Math.PI) * 0.85,
              0.5,
            );
            p.scale.setScalar((1 - i / 9) * 1.3);
          });
      }
      if (f === 'truck') {
        if (v === 0) {
          toy.position.x += -0.48 + 1.0 * a;
          toy.position.y += pulse(t, 0.65, 1.2) * 0.53;
          toy.rotation.z += pulse(t, 0.65, 1.2) * -0.32;
        }
        if (v === 1) {
          toy.position.x += Math.sin(a * Math.PI * 1.5) * 0.55;
          toy.rotation.y += hop * 1.1;
          burst(t, 1.2, '#E7FAFF');
        }
        if (v === 2) {
          toy.position.x += Math.sin(a * Math.PI * 2) * 0.48;
          toy.position.z += Math.cos(a * Math.PI * 2) * 0.25;
          toy.rotation.y += a * Math.PI * 2;
          burst(t, 1.7, '#FFD15A');
        }
      }
      if (f === 'miniclaw') {
        // Raw cabinet is 2.25 units tall; these translations remain in GLB units.
        const down = progress(t, 0.25, 0.9),
          up = progress(t, 1.15, 1.9),
          carry = progress(t, 1.9, 2.35),
          drop = v === 2 ? progress(t, 2.35, 2.65) : 0;
        clawParts.forEach(({ n, p }) => {
          n.position.copy(p);
          n.position.y += -0.65 * down + 0.65 * up;
          n.position.x += carry * (v === 0 ? -0.22 : 0.3);
        });
        inner.forEach(({ n, p }) => {
          n.position.copy(p);
          n.position.y += 0.65 * up - 0.65 * drop;
          n.position.x += carry * (v === 0 ? -0.22 : 0.3);
        });
      }
      if (f === 'hermit') {
        if (v === 0) {
          toy.scale.y *= 1 - 0.23 * pulse(t, 0.1, 0.65);
          toy.position.x += Math.sin(t * 7) * 0.08 * hop + 0.35 * late;
          toy.rotation.y += Math.sin(t * 5) * 0.2 * hop;
          burst(t, 1.6, '#ACE5EE', 1);
        }
        if (v === 1) {
          toy.position.x += Math.sin(a * Math.PI * 2) * 0.35;
          toy.position.z += Math.cos(a * Math.PI * 2) * 0.25;
          toy.rotation.y += a * Math.PI * 2;
          particles.forEach((p, i) => {
            p.visible = i < 3;
            p.position.set(
              Math.sin(a * 7 - i * 0.6) * 0.5,
              0.08 + Math.abs(Math.sin(t * 5 - i)) * 0.15,
              Math.cos(a * 7 - i * 0.6) * 0.35,
            );
          });
        }
        if (v === 2) {
          toy.position.y += progress(t, 0.3, 1.3) * 0.17;
          toy.rotation.z += Math.sin(t * 9) * 0.045 * hop;
          flag.scale.x = progress(t, 1.3, 1.9);
          stem.scale.y = progress(t, 1.1, 1.8);
          burst(t, 1.8, '#FFE29A');
        }
      }
      if (f === 'skate') {
        if (v === 0) {
          toy.position.z += a * 0.45;
          toy.rotation.x += pulse(t, 0.7, 1.5) * 0.35;
          toy.rotation.y += progress(t, 0.8, 2.4) * Math.PI * 2;
        }
        if (v === 1) {
          toy.position.x += Math.sin(a * Math.PI * 4) * 0.48;
          toy.position.z += a * 0.5;
          toy.rotation.z += Math.cos(a * Math.PI * 4) * 0.2;
          toy.rotation.y += Math.cos(a * Math.PI * 4) * 0.45;
        }
        if (v === 2) {
          toy.rotation.y += a * Math.PI * 5;
          toy.position.y += Math.abs(Math.sin(t * 8)) * 0.12 * hop;
          disco.rotation.y = t * 2;
          props
            .slice(-6)
            .forEach((p, i) => (p.visible = Math.floor(t * 6 + i) % 3 !== 0));
          burst(t, 1.7);
        }
      }
      if (f === 'icepop') {
        if (v === 0) {
          toy.rotation.x -= pulse(t, 0.3, 0.7) * 0.3;
          particles.forEach((p, i) => {
            let q = clamp((t - 0.8 - i * 0.15) / 1.25);
            p.visible = i < 3 && q > 0 && q < 1;
            p.material.color.set('#302B35');
            p.scale.set(0.7, 1.6, 0.55);
            p.position.set(
              (i - 1) * q * 0.5,
              0.8 + q * 0.8 - q * q * 0.9,
              0.3 + q * 0.65,
            );
          });
        }
        if (v === 1) {
          toy.rotation.y += a * Math.PI * 4;
          particles.forEach((p, i) => {
            let q = progress(t, 0.25 + i * 0.08, 1.1 + i * 0.08);
            p.visible = q > 0;
            p.material.color.set('#FFF1D6');
            p.position.set(
              Math.sin(i * 0.8) * 0.4 * q,
              0.07 + i * 0.055 * q,
              Math.cos(i * 0.8) * 0.4 * q,
            );
            p.scale.setScalar(1.6 * q);
          });
        }
        if (v === 2) {
          toy.position.y += progress(t, 1, 2.35) * 0.95;
          toy.rotation.z += Math.sin(t * 30) * 0.03 * (1 - a);
          particles.forEach((p, i) => {
            p.visible =
              t > 0.25 && t < 1 ? i < 3 && Math.floor(t * 6) === i : t >= 1;
            let q = (t * 1.2 + i / 12) % 1;
            p.material.color.set('#C7F8FF');
            p.position.set(
              Math.sin(i * 2.4) * q * 0.25,
              0.65 + progress(t, 1, 2.35) * 0.95 - q * 0.7,
              Math.cos(i * 2.4) * q * 0.25,
            );
            p.scale.setScalar(1.8 * (1 - q));
          });
        }
      }
      if (f === 'axolotl')
        hoops.forEach((p, i) => {
          p.scale.setScalar(0.8 + ((t * 0.7 + i * 0.3) % 1));
          p.visible = v === 2;
        });
    };
  }
  Object.entries(entries).forEach(([family, rows]) =>
    rows.forEach(([variant, title, description], i) =>
      registerLanding(family + '-' + variant, {
        title,
        description,
        build: (ctx) => build(ctx, family, i),
      }),
    ),
  );
}
