var e={gear:`function design(n, t, load, eta) {
    return [18, 19, 20, 21, 22, 24, 26].map((z) => {
      const i = (64 - z) / z,
        speed = n / i,
        torque = (t * i * eta) / 100;
      return [
        z + " / " + (64 - z),
        i,
        speed,
        torque,
        [speed < 36 ? "\u8F6C\u901F\u4F4E" : "", torque < load ? "\u529B\u77E9\u4F4E" : ""]
          .filter(Boolean)
          .join("\u3001") || "\u901A\u8FC7",
      ];
    });
  }`,arm:`function ellipse(a, b) {
    const r = Math.PI / 180;
    return [0, 30, 60, 90, 120, 150].map((q) => {
      const x = -90 * Math.sin(q * r),
        y = 90 * Math.cos(q * r);
      const u = (a * r) ** 2,
        v = (b * r) ** 2;
      const A = x * x * (u + v),
        B = x * ((120 + y) * u + y * v),
        C = (120 + y) ** 2 * u + y * y * v;
      const gap = Math.hypot(A - C, 2 * B);
      return [
        q,
        Math.sqrt(A),
        Math.sqrt(C),
        Math.sqrt((A + C + gap) / 2),
        Math.sqrt(Math.max(0, (A + C - gap) / 2)),
      ];
    });
  }`,ik:`function branches(y, dx) {
    return [-180, -120, -60, -20, 0, 20, 60, 120, 180].map((s) => {
      const x = s + dx,
        r = Math.hypot(x, y);
      if (r < 30 || r > 210) return [x, r, "\u8D8A\u754C", "\u8D8A\u754C", "\u2014"];
      const b = Math.acos((r * r - 22500) / 21600),
        d = 180 / Math.PI;
      const u = Math.atan2(y, x),
        v = Math.atan2(90 * Math.sin(b), 120 + 90 * Math.cos(b));
      return [x, r, (u - v) * d, (u + v) * d, b * d];
    });
  }`,crank:`function linkage(n, F) {
    return [80, 100, 125, 160, 200].map((L) => {
      const beta = Math.asin(50 / L);
      let peak = 0,
        phase = 0;
      for (let j = 0; j <= 1800; j++) {
        const a = (j * Math.PI) / 1800,
          s = Math.sin(a),
          c = Math.cos(a);
        const v =
          (Math.abs(50 * s + (2500 * s * c) / Math.sqrt(L * L - 2500 * s * s)) *
            n *
            Math.PI) /
          30;
        if (v > peak) {
          peak = v;
          phase = j / 10;
        }
      }
      return [L, (beta * 180) / Math.PI, peak, phase, F * Math.tan(beta)];
    });
  }`,screw:`function screw(t, n, eta) {
    return [2, 4, 6, 8, 10, 12, 16].map((p) => {
      const v = p * Math.min(n / 60, 18000 / 2000),
        force = (2 * Math.PI * t * eta * 10) / p;
      return [
        p,
        v,
        force,
        p / 2,
        v >= 55 && force >= 170 && p <= 10 ? "\u901A\u8FC7" : "\u6DD8\u6C70",
      ];
    });
  }`,grip:`function offset(m, a, N, mu) {
    const F = m * (9.81 + a);
    return [0, 5, 10, 15, 20, 25, 30].map((e) => {
      const right = F * (0.5 + e / 80);
      return [e, F - right, right, mu * N - right, right / mu];
    });
  }`,jacobian:`function damped(v, l) {
    return [80, 40, 20, 10, 5, 1, 0].map((q) => {
      const x = -90 * Math.sin((q * Math.PI) / 180),
        z = 90 * Math.cos((q * Math.PI) / 180),
        y = z + 120;
      const A = 2 * x * x + l * l,
        B = x * (y + z),
        C = y * y + z * z + l * l,
        d = A * C - B * B;
      if (!d) return [q, "\u79E9\u4E8F", "\u79E9\u4E8F", v];
      const u = (v * C) / d,
        w = (-v * B) / d,
        p = x * u + y * w,
        r = x * u + z * w;
      return [q, p, r, Math.hypot(x * (p + r) - v, y * p + z * r)];
    });
  }`,backlash:`function deadband(gap, sign) {
    const xs = [-6, -4, -2, 0, 2, 4, 6],
      h = gap / 2;
    let y = -6 + sign * h;
    function update(x) {
      y = Math.max(x - h, Math.min(x + h, y));
      return y;
    }
    const forward = xs.map(update),
      reverse = [...xs].reverse().map(update).reverse();
    return xs.map((x, i) => [
      x,
      forward[i],
      reverse[i],
      reverse[i] - forward[i],
    ]);
  }`,step:`function pulseBudget(lead, v, limit, spacing, budget) {
    return [1, 2, 4, 8, 16, 32].map((m) => {
      const pulses = (200 * m) / lead,
        pitch = 1000 / pulses,
        rate = (v * pulses) / 1000,
        cap = (limit * budget) / 100;
      const fail = [
        pitch > spacing ? "\u95F4\u8DDD\u8FC7\u5927" : "",
        rate > cap ? "\u9891\u7387\u8D85\u9650" : "",
      ].filter(Boolean);
      return [m, pitch, rate, (cap * 1000) / pulses, fail.join("\u3001") || "\u6EE1\u8DB3"];
    });
  }`,motor:`function operatingPoint(t, k) {
    return [6, 9, 12, 18, 24].map((u) => {
      let lo = 0,
        hi = u / 0.08;
      for (let j = 0; j < 40; j++) {
        const w = (lo + hi) / 2;
        if ((0.08 * (u - 0.08 * w)) / 2 > t + k * 1e-6 * w * w) lo = w;
        else hi = w;
      }
      const current = (u - 0.08 * lo) / 2;
      return [
        u,
        (lo * 30) / Math.PI,
        current,
        0.08 * current * lo,
        2 * current ** 2,
      ];
    });
  }`,pwm:`function ripple(d, r, l) {
    return [1, 2, 4, 8, 12, 20].map((f) => {
      const a = Math.exp((-r * d) / 100 / (f * l)),
        b = Math.exp((-r * (1 - d / 100)) / (f * l));
      const high = (12 * (1 - a)) / (r * (1 - a * b));
      return [f, b * high, high, high * (1 - b), (12 * d) / 100 / r];
    });
  }`,encoder:`function speed(dt, jitter) {
    const n = 4096,
      ticks = [4079, 4087, 4094, 6, 13, 21, 30],
      noise = [0, 1, -1, 0.5, -0.5, 0];
    return noise.map((k, i) => {
      const raw = ticks[i + 1] - ticks[i],
        d = ((raw + 1.5 * n) % n) - n / 2;
      return [
        ticks[i + 1],
        raw,
        d,
        (60000 * d) / (dt * n),
        (60000 * d) / ((dt + k * jitter) * n),
      ];
    });
  }`,power:`function shift(ah, cpu, eff) {
    const phases = [
      [140, 2],
      [30, 1],
      [260, 1],
      [12, 2],
    ];
    const cost =
      (phases.reduce((s, [w, m]) => s + ((w + cpu) * m) / 60, 0) * 100) / eff;
    return [0.65, 0.75, 0.85, 0.95].map((k) => {
      const energy = 24 * ah * k,
        count = Math.floor(energy / cost);
      return [
        Math.round(k * 100) + "%",
        energy,
        cost,
        count,
        energy - cost * count,
      ];
    });
  }`,bus:`function schedule(rate, T, D) {
    const c = 130 / rate;
    return [0, 2, 4, 6, 8].map((h) => {
      const ends = Array.from({ length: 8 }, (_, i) => (h + i + 1) * c);
      return [
        h,
        (100 * ends[7]) / T,
        ends[0],
        ends[7],
        ends.filter((v) => v > D + 1e-9).length,
      ];
    });
  }`,foc:`function alignment(e, I) {
    return [1, 2, 4, 7, 8, 10].map((p) => {
      const x = (p * e * Math.PI) / 180;
      return [p, p * e, -I * Math.sin(x), I * Math.cos(x), I / Math.cos(x)];
    });
  }`,winding:`function identify(t, check) {
    return [1.08, 1.13, 1.18, 1.23, 1.28].map((i) => {
      const r = 6 / 3,
        tau = -t / Math.log1p(-i / 3);
      return [i, r, tau, r * tau, 5 * (1 - Math.exp(-2 / tau)) - check];
    });
  }`,pid:`function compare(kp, ki, ms, record) {
    const dt = ms / 1000;
    return [0, 1, 2, 3, 5, 8].map((kd) => {
      let x = 0,
        v = 0,
        sum = 0,
        peak = 0,
        iae = 0,
        effort = 0,
        last = 0;
      const stride = Math.ceil(20 / ms),
        steps = Math.floor(6000 / ms);
      record?.(kd, 0, x);
      for (let k = 1; k <= steps; k++) {
        const e = 1 - x;
        sum += e * dt;
        const u = kp * e + ki * sum - kd * v;
        v += dt * (u - v - 0.6);
        x += dt * v;
        if (k % stride === 0 || k === steps) record?.(kd, k * dt, x);
        peak = Math.max(peak, x);
        if (Math.abs(1 - x) > 0.02) last = k;
        iae += Math.abs(e) * dt;
        effort += u * u * dt;
      }
      return [
        kd,
        100 * Math.max(0, peak - 1),
        last === steps ? "\u7A97\u5185\u672A\u6536\u655B" : (last + 1) * dt,
        iae,
        effort,
      ];
    });
  }`,spring:`function identify(m, T, end) {
    return [-0.4, -0.2, 0, 0.2, 0.4].map((noise) => {
      const d = Math.log(20 / (end + noise)) / 3,
        z = d / Math.hypot(d, 2 * Math.PI);
      const w = (2 * Math.PI) / T / Math.sqrt(1 - z * z);
      return [end + noise, z, w, m * w * w, 2 * m * w * z];
    });
  }`,feed:`function reversal(k, b, f) {
    return [30, 60, 120, 240, 360].map((v) => {
      const e = ((1 - b) * v + f) / k;
      const forward = e + 0.6,
        backward = -e + 0.6;
      return [
        v,
        forward,
        backward,
        (forward - backward) / 2,
        (forward + backward) / 2,
      ];
    });
  }`,profile:`function line(x, y) {
    const L = Math.hypot(x, y),
      v = Math.min((1.2 * L) / x, y ? (0.6 * L) / y : Infinity),
      a = Math.min((2 * L) / x, y ? L / y : Infinity);
    return [0.3, 0.6, 0.9, 1.2, 1.5, 2].map((cap) => {
      const p = Math.min(cap, v, Math.sqrt(a * L)),
        r = p / a,
        c = Math.max(0, L / p - r);
      return [cap, p, r, c, 2 * r + c];
    });
  }`,delay:`function delayed(k, tau) {
    return [-100, -40, 0, 40, 100].map((offset) => {
      const ms = tau + offset,
        lag = ms / 2,
        x = [0];
      let a = 0,
        b = 0;
      for (let i = 0; i < 5000; i++) {
        const y = x[i] + 0.002 * k * (1 - x[Math.max(0, i - lag)]);
        x.push(y);
        if (i >= 1000 && i < 2000) a = Math.max(a, Math.abs(1 - y));
        if (i >= 4000) b = Math.max(b, Math.abs(1 - y));
      }
      return [
        ms,
        (k * ms) / 1000,
        a,
        b,
        (k * ms) / 1000 < Math.PI / 2 ? "\u7A33\u5B9A\u4FA7" : "\u4E34\u754C\u6216\u53D1\u6563",
      ];
    });
  }`,sample:`function aliases(f, a, b) {
    const fold = (x, r) => Math.abs(x - r * Math.round(x / r));
    return Array.from({ length: 61 }, (_, i) => i)
      .filter((x) => fold(x, a) === fold(f, a))
      .map((x) => [
        x,
        fold(x, a),
        fold(x, b),
        fold(x, b) === fold(f, b) ? "\u4FDD\u7559" : "\u6392\u9664",
      ]);
  }`,windup:`function antiWindup(ki, limit, back) {
    return ["\u666E\u901A", "\u6761\u4EF6", "\u53CD\u7B97"].map((mode) => {
      let x = 0,
        I = 0,
        stored,
        after,
        cross = null,
        saturated = 0;
      for (let i = 0; i < 6000; i++) {
        if (i === 2000) stored = I;
        if (i === 3000) after = x;
        const e = (i < 2000 ? 2 : 0) - x,
          raw = 2 * e + I,
          u = Math.max(-limit, Math.min(limit, raw));
        if (u !== raw) saturated += 0.001;
        if (mode !== "\u6761\u4EF6" || e * (raw - u) <= 0)
          I += 0.001 * (ki * e + (mode === "\u53CD\u7B97" ? back * (u - raw) : 0));
        x += 0.001 * (u - x);
        if (i >= 2000 && cross === null && x <= 0) cross = (i - 1999) / 1000;
      }
      return [mode, stored, after, cross ?? "\u672A\u8FC7\u96F6", saturated];
    });
  }`,lqr:`function horizon(Q, R, F) {
    let P = F,
      x = 3;
    const K = [];
    for (let i = 7; i >= 0; i--) {
      K[i] = P / (P + R);
      P = Q + (P * R) / (P + R);
    }
    return K.map((k, i) => {
      const u = -k * x,
        row = [i, k, x, u, Q * x * x + R * u * u];
      x += u;
      return row;
    });
  }`,lidar:`function beam(D, step) {
    return [1, 2, 3, 4, 5, 8, 10].map((r) => {
      const width = (360 / Math.PI) * Math.asin(D / (2000 * r)),
        k = width / step;
      return [r, width, k, 100 * Math.min(1, k), Math.floor(k)];
    });
  }`,camera:`function lens(z, w, k) {
    return [500, 700, 900, 1000, 1100, 1200, 1500].map((f) => {
      const view = (z * 1280) / f,
        p = (w * f) / z;
      return [
        f,
        view,
        p,
        z / f,
        view < 900 ? "\u89C6\u91CE\u4E0D\u8DB3" : p < k ? "\u7EC6\u8282\u4E0D\u8DB3" : "\u6EE1\u8DB3",
      ];
    });
  }`,stereo:`function depth(B, f, e) {
    return [1, 1.5, 2, 3, 4, 5, 6].map((z) => {
      const d = (f * B) / (1000 * z),
        near = 1000 * z - (f * B) / (d + e),
        far = (f * B) / (d - e) - 1000 * z;
      return [z, d, near, far, far <= 30 ? "\u6EE1\u8DB3" : "\u8D85\u5DEE"];
    });
  }`,imu:`function bias(b, drift, n) {
    let seed = 47;
    const series = Array.from({ length: 12000 }, (_, i) => {
      seed = (seed * 16807) % 2147483647;
      return b + (drift * i) / 6000 + n * ((2 * seed) / 2147483647 - 1);
    });
    const sum = (a, b) => series.slice(a, b).reduce((x, y) => x + y, 0);
    return [1, 2, 5, 10, 30, 60].map((s) => {
      const m = s * 100,
        est = sum(0, m) / m,
        raw = sum(m, m + 6000) / 100;
      return [s, est, raw, raw - 60 * est];
    });
  }`,filter:`function settling(s, f, D) {
    return [0.05, 0.1, 0.15, 0.2, 0.25, 0.4, 0.6, 1].map((a) => {
      const sigma = s * Math.sqrt(a / (2 - a)),
        frames = a === 1 ? 1 : Math.ceil(Math.log(0.1) / Math.log(1 - a));
      return [
        a,
        sigma,
        frames,
        (frames * 1000) / f,
        sigma <= 0.4 && (frames * 1000) / f <= D ? "\u6EE1\u8DB3" : "\u672A\u6EE1\u8DB3",
      ];
    });
  }`,force:`function calibration(k, b, q) {
    const raw = (x) => k * x + b + (q * x * x) / 1000,
      fit = [0, 10, 20, 30, 40];
    const sum = (f) => fit.reduce((s, x) => s + f(x), 0);
    const slope = sum((x) => (x - 20) * raw(x)) / sum((x) => (x - 20) ** 2);
    const offset = sum(raw) / fit.length - 20 * slope;
    return [0, 5, 10, 20, 25, 30, 35, 40].map((x) => {
      const y = (raw(x) - offset) / slope;
      return [x, fit.includes(x) ? "\u62DF\u5408" : "\u9A8C\u8BC1", raw(x), y, y - x];
    });
  }`,kalman:`function gating(Q, R, limit, outlier) {
    let x = 0,
      P = 1;
    return [1, 0.93, outlier, 1.08, 0.98, 1.02, 1.1, 1].map((z, i) => {
      P += Q;
      const innovation = z - x,
        S = P + R,
        nis = innovation ** 2 / S,
        k = nis > limit ? 0 : P / S;
      x += k * innovation;
      P *= 1 - k;
      return [i + 1, z, nis, k, x, P];
    });
  }`,distort:`function invert(k, h, d, x) {
    const out = [];
    for (let j = 0; j < 9; j++) {
      const f = x + k * x ** 3 + h * x ** 5 - d,
        g = 1 + 3 * k * x * x + 5 * h * x ** 4;
      const status =
        x < 0 || x > 1
          ? "\u8D8A\u754C"
          : Math.abs(g) < 1e-5
            ? "\u659C\u7387\u8FC7\u5C0F"
            : Math.abs(f) < 1e-7
              ? "\u6536\u655B"
              : "\u8FED\u4EE3";
      out.push([j, x, f * 1e4, g, status]);
      if (status !== "\u8FED\u4EE3") break;
      x -= f / g;
    }
    return out;
  }`,topic:`function streams(count, hz, remote, budget) {
    return [
      [320, 240],
      [640, 480],
      [960, 540],
      [1280, 720],
      [1920, 1080],
    ].map(([w, h]) => {
      const size = (w * h * 3) / 1e6,
        incoming = count * hz * size,
        net = incoming * remote * 8;
      return [w + "\xD7" + h, size, incoming, net, 100 * (1 - net / budget)];
    });
  }`,qos:`function queues(depth, cost, stall) {
    return ["\u79FB\u9664\u6700\u65E7", "\u62D2\u7EDD\u65B0\u5E27"].map((policy) => {
      const pending = [],
        ages = [];
      let free = 0,
        lost = 0;
      for (let t = 0; t < 2000; t++) {
        if (t < 500 && t % 20 === 0) {
          if (pending.length === depth) {
            lost++;
            if (policy === "\u79FB\u9664\u6700\u65E7") pending.shift();
          }
          if (pending.length < depth) pending.push(t);
        }
        if (t >= free && pending.length) {
          ages.push(t - pending.shift());
          free = t + cost + (ages.length === 4 ? stall : 0);
        }
      }
      return [
        policy,
        ages.length,
        lost,
        ages.reduce((s, x) => s + x, 0) / ages.length,
        Math.max(...ages),
      ];
    });
  }`,tf:`function closure(beta, offset) {
    function transform(x, y, a) {
      const t = (a * Math.PI) / 180;
      return [
        x * Math.cos(t) - y * Math.sin(t),
        x * Math.sin(t) + y * Math.cos(t),
      ];
    }
    const [u, v] = transform(1.2, 0.2, beta),
      d = offset / 1000;
    const error = ([x, y]) => 1000 * Math.hypot(x - 1.2, y - 0.2);
    return [-90, -30, 0, 45, 135].map((a) => {
      const [x, y] = transform(u + d, v, a),
        [r, s] = transform(x, y, -a);
      const correct = transform(r - d, s, -beta),
        wrong = transform(r, s, -beta);
      return [a, x + 2, y + 1, error(correct), error([wrong[0] - d, wrong[1]])];
    });
  }`,task:`function response(est, log, B) {
    const tasks = [
      ["\u91C7\u6837", 200, 1000],
      ["\u4F30\u8BA1", est, 3000],
      ["\u65E5\u5FD7", log, 6000],
    ];
    return tasks.map(([name, C, T], i) => {
      let r = C + B;
      for (let k = 0; k < 80 && r <= T; k++) {
        const next =
          C +
          B +
          tasks
            .slice(0, i)
            .reduce((s, [, c, t]) => s + c * Math.ceil(r / t), 0);
        if (next === r) break;
        r = next;
      }
      return [name, C, T, r > T ? ">" + T : r, r > T ? "\u8D85\u51FA\u9884\u7B97" : "\u6EE1\u8DB3"];
    });
  }`,state:`function replay(T, ack, gap) {
    const events = [
      [0, "\u53D1\u51FA 1", 1],
      [T, "\u8D85\u65F6", -1],
      [T + gap, "\u53D1\u51FA 2", 2],
      [ack, "\u786E\u8BA4 1", 3],
      [T + gap + 100, "\u786E\u8BA4 2", 4],
    ];
    const a = { phase: "\u7A7A\u95F2", id: 0 },
      b = { ...a };
    function handle(s, code, strict) {
      if (s.phase === "\u642C\u8FD0") return "\u642C\u8FD0";
      if (code === -1) s.phase = "\u7B49\u5F85\u91CD\u8BD5";
      if (code === 1 || code === 2) {
        s.id = code;
        s.phase = "\u7B49\u5F85 " + code;
      }
      if (
        code > 2 &&
        s.phase.startsWith("\u7B49\u5F85 ") &&
        (!strict || s.id === code - 2)
      )
        s.phase = "\u642C\u8FD0";
      return s.phase;
    }
    return events
      .sort((x, y) => x[0] - y[0])
      .map(([t, e, k]) => [t, e, handle(a, k, false), handle(b, k, true)]);
  }`,serial:`function batch(hz, baud, limit) {
    return [1, 2, 3, 4, 6, 8, 12].map((n) => {
      const send = (10000 * (12 * n + 6)) / baud,
        load = (send * hz) / (10 * n);
      const age = send + (1000 * (n - 1)) / hz;
      return [
        n,
        send,
        load,
        age,
        load > 100 ? "\u6301\u7EED\u79EF\u538B" : age > limit ? "\u8D85\u8FC7\u65F6\u9650" : "\u53EF\u884C",
      ];
    });
  }`,urdf:`function frames(limit, e) {
    const r = Math.PI / 180,
      L = 320;
    return [-135, -90, -45, 0, 45, 90, 135].map((q) => {
      const u = Math.max(-limit, Math.min(limit, q)),
        a = (30 + u) * r;
      const x = 120 + L * Math.cos(a),
        y = L * Math.sin(a);
      const bias = Math.hypot(
        x - 120 - L * Math.cos(a + e * r),
        y - L * Math.sin(a + e * r),
      );
      return [q, u, x, y, bias, 240 * Math.abs(Math.sin((u * r) / 2))];
    });
  }`,sync:`function pairing(offset, gate, v) {
    let used = -1;
    const times = [9, 48, 86, 130, 169];
    return [0, 33, 67, 100, 133, 167].map((t) => {
      const pick = times
        .map((x, i) => ({ x, i, d: Math.abs(x + offset - t) }))
        .filter((p) => p.i > used && p.d <= gate)
        .sort((a, b) => a.d - b.d)[0];
      if (!pick) return [t, "\u7F3A\u5E27", "\u2014", "\u2014", "\u2014"];
      used = pick.i;
      return [t, pick.x, pick.x + offset, pick.d, pick.d * v];
    });
  }`,astar:`function graph(w, a, b) {
    const edges = {
      S: [
        ["A", 3],
        ["B", 1],
      ],
      A: [["C", a]],
      B: [
        ["C", b],
        ["G", 8],
      ],
      C: [["G", 1]],
      G: [],
    };
    const h = { S: 4, A: 1, B: 4, C: 1, G: 0 },
      best = { S: 0 },
      queue = [["S", 0, "S"]],
      log = [];
    while (queue.length) {
      queue.sort(([x, g], [y, k]) => g + w * h[x] - k - w * h[y]);
      const [u, d, path] = queue.shift();
      if (best[u] < d) continue;
      log.push([log.length + 1, u, d, d + w * h[u], path]);
      if (u === "G") break;
      for (const [v, cost] of edges[u]) {
        if (d + cost >= (best[v] ?? Infinity)) continue;
        best[v] = d + cost;
        queue.push([v, d + cost, path + " \u2192 " + v]);
      }
    }
    return log;
  }`,dijkstra:`function heading(penalty, v) {
    const approaches = [
      ["\u5317", 4, 1],
      ["\u4E1C", 5, 0],
      ["\u897F", 4.5, 2],
    ];
    return approaches.map(([h, d, n]) => [
      h,
      d,
      n,
      (d + 3) / v + n * penalty,
      d === 4 ? "\u4FDD\u7559" : "\u5220\u9664",
    ]);
  }`,rrt:`function trials(gap, step, record) {
    return [0, 10, 30, 60, 90, 100].map((bias) => {
      const wins = [];
      for (let seed = 1; seed <= 20; seed++) {
        let state = seed * 1337,
          completed = 0;
        const random = () => {
          state = (state * 16807) % 2147483647;
          return state / 2147483647;
        };
        const tree = [[0.1, 0.2]];
        for (let i = 1; i <= 180; i++) {
          const [x, y] =
            random() < bias / 100 ? [0.9, 0.2] : [random(), random()];
          let d = Infinity,
            a,
            b;
          for (const [u, v] of tree) {
            const k = (x - u) ** 2 + (y - v) ** 2;
            if (k < d) {
              d = k;
              a = u;
              b = v;
            }
          }
          if (!d) continue;
          const f = Math.min(1, step / 100 / Math.sqrt(d)),
            X = a + f * (x - a),
            Y = b + f * (y - b);
          if (
            (a - 0.5) * (X - 0.5) <= 0 &&
            Math.abs(b + ((0.5 - a) * (Y - b)) / (X - a) - 0.78) > gap / 200
          )
            continue;
          tree.push([X, Y]);
          if (Math.hypot(X - 0.9, Y - 0.2) < 0.06) {
            wins.push(i);
            completed = i;
            break;
          }
        }
        record?.(bias, seed, completed);
      }
      return [
        bias,
        wins.length,
        wins.length ? wins.reduce((x, y) => x + y) / wins.length : "\u2014",
        wins.length ? Math.max(...wins) : "\u2014",
      ];
    });
  }`,field:`function equilibrium(k, g) {
    const f = (x) => g - x - k / (5 - x) ** 2;
    let l = 0,
      r = 4.999;
    for (let i = 0; i < 50; i++) {
      const m = (l + r) / 2;
      if (f(m) > 0) l = m;
      else r = m;
    }
    return [-1, -0.2, 0, 0.2, Math.min(0.3, (5 - l) * 0.9)].map((d) => {
      const x = l + d;
      return [
        x,
        g - x,
        k / (5 - x) ** 2,
        f(x),
        Math.abs(f(x)) < 1e-7 ? "\u505C\u4F4F" : f(x) > 0 ? "\u5411\u53F3" : "\u5411\u5DE6",
      ];
    });
  }`,odom:`function odometry(l, r, theta) {
    const a = 5 / l,
      b = 5 / r,
      B = ((0.63 * a + 0.65 * b) * 180) / (theta * Math.PI);
    return [
      ["\u539F\u59CB", 1, 1, 0.4],
      ["\u53EA\u4FEE\u8F6E\u5F84", a, b, 0.4],
      ["\u540C\u65F6\u4FEE\u8F6E\u8DDD", a, b, B],
    ].map(([name, x, y, w]) => {
      const turn = ((1.67 * y - 1.01 * x) * 180) / (Math.PI * w);
      return [name, x, y, w, turn, turn - 90];
    });
  }`,pursuit:`function lookahead(mm, v, max) {
    const e = mm / 1000;
    return [0.12, 0.2, 0.35, 0.5, 0.8, 1.2].map((d) => {
      const k = (2 * e) / (d * d + e * e),
        l = v * (1 - 0.225 * k),
        r = v * (1 + 0.225 * k);
      const f = Math.min(1, max / Math.max(Math.abs(l), Math.abs(r)));
      return [d, k, l * f, r * f, v * f];
    });
  }`,slam:`function robust(value, delta) {
    const z = [10.3, 9.92, 10.02, 10.1, 9.98, value];
    let x = z.reduce((a, b) => a + b) / z.length;
    return Array.from({ length: 7 }, (_, i) => {
      const weights = z.map((v) =>
        Math.min(1, delta / Math.max(1e-9, Math.abs(v - x))),
      );
      const row = [i, x, x - 10, weights[5]];
      x =
        z.reduce((s, v, k) => s + v * weights[k], 0) /
        weights.reduce((a, b) => a + b);
      return row;
    });
  }`,occupancy:`function grid(hit, weight, free) {
    let a = 0,
      b = 0,
      c = 0;
    const prob = (x) => 100 / (1 + Math.exp(-x));
    return Array.from({ length: 8 }, (_, i) => {
      const p = i < 5 ? hit : free,
        d = Math.log(p / (1 - p));
      a += d;
      b += d * (i > 0 && i < 5 ? weight : 1);
      c = Math.max(-3, Math.min(3, c + d));
      return [i + 1, i < 5 ? "\u547D\u4E2D" : "\u7A7A\u95F2", prob(a), prob(b), prob(c)];
    });
  }`,gradient:`function descent(k, lr) {
    return [0, 1, 2, 4, 8, 16, 24].map((n) => {
      const x = (1 - lr) ** n,
        y = (1 - lr * k) ** n;
      return [n, x, y, (x * x + k * y * y) / 2, ((1 + k) * x * x) / 2];
    });
  }`,neuron:`function xor(k, offset) {
    const s = (x) => 1 / (1 + Math.exp(-k * x));
    return [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ].map(([a, b]) => {
      const x = a + b + 2 * offset,
        h = s(x - 0.5),
        g = s(x - 1.5),
        y = s(h - g - 0.5);
      return [a + " / " + b, h, g, y, y >= 0.5 === (a !== b) ? "\u6B63\u786E" : "\u9519\u8BEF"];
    });
  }`,knn:`function neighbors(x, y) {
    const samples = [
      [11, 1.4, "A"],
      [14, 1.3, "A"],
      [12, 1.6, "A"],
      [17, 0.2, "B"],
      [18, 0.3, "B"],
      [20, 0.1, "B"],
    ];
    return [
      ["mm \u4E0E A", 1, 1],
      ["m \u4E0E A", 0.001, 1],
      ["\u6309 10 mm\u30010.5 A \u7F29\u653E", 0.1, 2],
    ].map(([name, a, b]) => {
      const rank = samples
        .map(([u, v, c], i) => ({
          i: i + 1,
          c,
          d: Math.hypot((u - x) * a, (v - y) * b),
        }))
        .sort((p, q) => p.d - q.d)
        .slice(0, 3);
      const n = rank.filter((p) => p.c === "A").length;
      return [
        name,
        rank.map((p) => p.i).join(" / "),
        n,
        3 - n,
        n >= 2 ? "\u6B63\u5E38" : "\u7A7A\u6293",
      ];
    });
  }`,softmax:`function calibration(last, y) {
    const data = [
      [3, 1],
      [2, 1],
      [-3, 0],
      [-1, 0],
      [1, 1],
      [last, y],
    ];
    return [0.25, 0.5, 1, 1.5, 2, 3, 5].map((T) => {
      let hit = 0,
        confidence = 0,
        loss = 0;
      for (const [z, label] of data) {
        const d = z / T;
        hit += Number(d > 0 === Boolean(label));
        confidence += 1 / (1 + Math.exp(-Math.abs(d)));
        loss += Math.log1p(Math.exp(label ? -d : d));
      }
      return [
        T,
        (100 * hit) / data.length,
        (100 * confidence) / data.length,
        loss / data.length,
      ];
    });
  }`,rl:`function retries(percent, gamma, cost) {
    const p = percent / 100;
    let V = 4;
    return Array.from({ length: 7 }, (_, i) => {
      const q = -cost + gamma ** 3 * (9 * p + (1 - p) * V);
      V = Math.max(4, q);
      return [i + 1, q, V, q > 4 ? "\u5C1D\u8BD5" : "\u5373\u65F6"];
    });
  }`,clone:`function rollout(x, d, k) {
    let replay = x,
      clip = x,
      full = x;
    const log = [];
    for (let i = 0; i <= 16; i++) {
      if (i % 2 === 0)
        log.push([i, replay, clip, full, Math.abs(clip) > 5 ? "\u662F" : "\u5426"]);
      replay += d;
      clip += d - k * Math.max(-5, Math.min(5, clip));
      full += d - k * full;
    }
    return log;
  }`,attention:`function mask(s, t) {
    const weights = [s, 1, 0].map((x) => Math.exp((x - Math.max(s, 1)) / t));
    const sum = weights.reduce((a, b) => a + b);
    const [a, b, c] = weights.map((x) => x / sum);
    const row = (name, u, v, w, drop) => [
      name,
      100 * u,
      100 * v,
      100 * w,
      drop ? v - w : 2 * u + v - w,
      v + 2 * w,
    ];
    return [
      row("\u539F\u59CB", a, b, c, false),
      row("\u4EC5\u503C\u6E05\u96F6", a, b, c, true),
      row("\u79FB\u9664\u518D\u5F52\u4E00", 0, b / (b + c), c / (b + c), true),
      row("\u622A\u6389\u4E0D\u5F52\u4E00", 0, b, c, true),
    ];
  }`,quant:`function channels(bits, peak, clip) {
    const q = 2 ** (bits - 1) - 1;
    return [
      ["\u5171\u4EAB", peak, peak],
      ["\u9010\u901A\u9053", 1, peak],
      ["\u5171\u4EAB\u622A\u65AD", clip, clip],
    ].map(([name, a, b]) => {
      const codes = new Set();
      function mse(amplitude, range, save) {
        let sum = 0;
        for (let i = 0; i < 128; i++) {
          const x = amplitude * Math.sin((2 * Math.PI * i) / 128);
          const code = Math.max(-q, Math.min(q, Math.round((q * x) / range)));
          if (save) codes.add(code);
          sum += (x - (code * range) / q) ** 2;
        }
        return sum / 128;
      }
      const u = mse(1, a, true),
        v = mse(peak, b, false);
      return [
        name,
        codes.size,
        Math.sqrt(u),
        Math.sqrt(v),
        Math.sqrt((u + v) / 2),
      ];
    });
  }`,drive:`function route(B, max) {
    let x = 0,
      y = 0,
      a = 0;
    return [
      [1, 0, 2],
      [0.6, 1, Math.PI / 2],
      [0.8, 0, 1.5],
      [0, -2, Math.PI / 4],
    ].map(([v, w, t], i) => {
      const l = v - (w * B) / 2,
        r = v + (w * B) / 2,
        k = Math.min(1, max / Math.max(Math.abs(l), Math.abs(r)));
      const angle = w * t,
        end = a + angle;
      x += w ? (v / w) * (Math.sin(end) - Math.sin(a)) : v * t * Math.cos(a);
      y += w ? (v / w) * (Math.cos(a) - Math.cos(end)) : v * t * Math.sin(a);
      a = end;
      return [i + 1, l * k, r * k, t / k, x, y, (a * 180) / Math.PI];
    });
  }`,pick:`function yieldRate(L, hold, reset) {
    return [
      [0.3, 100],
      [0.5, 99],
      [0.7, 96],
      [0.9, 86],
      [1.1, 70],
    ].map(([v, n]) => {
      const t = (2 * L) / v + hold;
      return [v, n, t, 60 / t, (60 * n) / (100 * t + (100 - n) * reset)];
    });
  }`,payload:`function torque(m, a, i) {
    const L = 0.45,
      M = 1.8,
      J = L ** 2 * (M / 3 + m);
    return [0, 15, 30, 45, 60, 75, 90].map((q) => {
      const gravity = (m + M / 2) * 9.81 * L * Math.cos((q * Math.PI) / 180);
      const drive = (gravity + J * a) / (0.85 * i);
      return [q, gravity, J * a, drive, 0.4 - drive];
    });
  }`,error:`function budget(L, q, d) {
    let sum = 0,
      varSum = 0;
    const arc = (r, a) => 2 * r * Math.sin((a * Math.PI) / 360);
    return [
      ["\u57FA\u5EA7\u8F6C\u89D2", arc(L, q)],
      ["\u6CD5\u5170\u8F6C\u89D2", arc(d, 0.12)],
      ["\u5B89\u88C5\u504F\u5FC3", 0.18],
      ["\u91CD\u590D\u5B9A\u4F4D", 0.06],
    ].map(([name, e]) => {
      sum += e;
      varSum += (e * e) / 3;
      return [name, e, sum, Math.sqrt(varSum)];
    });
  }`,latency:`function predict(v, a, bias) {
    return [14, 17, 16, 55, 22, 95].map((cost) => {
      const t = (20 + cost) / 1000,
        est = t + bias / 1000;
      const actual = v * t + 0.5 * a * t * t;
      return [
        cost,
        t * 1000,
        1000 * actual,
        1000 * (actual - v * est),
        1000 * (actual - v * est - 0.5 * a * est * est),
      ];
    });
  }`,sim:`function transfer(M, D, k) {
    const rows = [];
    for (const m of [0.7 * M, M, 1.3 * M])
      for (const d of [0.6 * D, D, 1.4 * D]) {
        let x = 0,
          v = 0,
          peak = 0,
          uMax = 0;
        for (let j = 0; j < 2000; j++) {
          const u = k * (1 - x);
          v += (0.002 * (u - d * v)) / m;
          x += 0.002 * v;
          peak = Math.max(x, peak);
          uMax = Math.max(uMax, Math.abs(u));
        }
        rows.push([m, d, peak, 1 - x, uMax]);
      }
    return rows;
  }`,extrinsic:`function registration(deg, dx, bad) {
    const a = (deg * Math.PI) / 180;
    const transform = ([x, y], r, u, v) => [
      x * Math.cos(r) - y * Math.sin(r) + u,
      x * Math.sin(r) + y * Math.cos(r) + v,
    ];
    const p = [
        [0, 0],
        [400, 0],
        [400, 400],
        [0, 400],
      ],
      q = p.map((x) => transform(x, a, dx, 30));
    q[3][0] += bad;
    return [4, 3].map((n) => {
      const center = (P) =>
        [0, 1].map((j) => P.slice(0, n).reduce((s, v) => s + v[j], 0) / n);
      const A = center(p),
        B = center(q);
      let cross = 0,
        dot = 0;
      for (let i = 0; i < n; i++) {
        const x = p[i][0] - A[0],
          y = p[i][1] - A[1],
          u = q[i][0] - B[0],
          v = q[i][1] - B[1];
        cross += x * v - y * u;
        dot += x * u + y * v;
      }
      const r = Math.atan2(cross, dot),
        [u, v] = transform(A, r, 0, 0),
        x = B[0] - u,
        y = B[1] - v;
      const val = [900, 200],
        test = transform(val, r, x, y),
        truth = transform(val, a, dx, 30);
      return [
        n,
        (r * 180) / Math.PI,
        x,
        y,
        Math.hypot(test[0] - truth[0], test[1] - truth[1]),
      ];
    });
  }`,pipeline:`function flow(period, infer, spike) {
    const free = [0, 0, 0];
    return Array.from({ length: 8 }, (_, i) => {
      const arrival = i * period;
      let time = arrival,
        wait = 0,
        start;
      const jobs = [12, infer + (i === 2 ? spike : 0), 18];
      jobs.forEach((cost, k) => {
        const begin = Math.max(free[k], time);
        if (k === 1) start = begin;
        wait += begin - time;
        free[k] = time = begin + cost;
      });
      return [i + 1, arrival, start, time, wait, time - arrival];
    });
  }`,vla:`function decode(step, train, deploy, bins) {
    const token = Math.min(
      bins - 1,
      Math.max(0, Math.floor(((step / train + 1) * bins) / 2)),
    );
    const center = (2 * (token + 0.5)) / bins - 1;
    return Array.from({ length: 6 }, (_, i) => {
      const n = i + 1;
      return [
        n,
        token,
        n * step,
        n * center * train,
        n * center * deploy,
        n * (center * deploy - step),
      ];
    });
  }`,wam:`function contact(speed, gap, lag, slip) {
    return Array.from({ length: 9 }, (_, i) => {
      const x = Math.max(0, i - lag) * speed;
      const predicted = 30 + Math.max(0, i * speed - gap);
      const replay = 30 + Math.max(0, x - gap) * (1 - slip / 100);
      return [i, x, predicted, replay, predicted - replay];
    });
  }`,foundation:`function skill(grasp, move, look) {
    return [
      ["\u76F4\u63A5\u6293\u676F", 0.92, grasp / 100],
      ["\u5411\u4FA7\u65B9\u6362\u4F4D", 0.68, move / 100],
      ["\u6362\u89C6\u89D2\u786E\u8BA4", look / 100, 0.96],
      ["\u7A7A\u624B\u653E\u7F6E", 0.07, 0],
    ]
      .map(([name, a, b]) => [name, a, b, a * b])
      .sort((a, b) => b[3] - a[3]);
  }`,agent:`function inspect(left, quality, cost) {
    const p = left / 100,
      q = quality / 100;
    const correct =
      Math.max(p * q, (1 - p) * (1 - q)) + Math.max(p * (1 - q), (1 - p) * q);
    return [
      ["\u76F4\u63A5\u9009\u5DE6", p, 0, p],
      ["\u76F4\u63A5\u9009\u53F3", 1 - p, 0, 1 - p],
      ["\u89C2\u5BDF\u540E\u9009\u62E9", correct, cost, correct - cost],
    ];
  }`,rua:`function verify(done, frame, error, limit) {
    const events = [
      [0, "\u4EFB\u52A1\u5165\u961F", 0],
      [60, "\u6267\u884C\u4E2D", 60],
      [done, "\u5B8C\u6210\u56DE\u6267", done],
      [frame + 30, "\u89C6\u89C9\u53CD\u9988", frame],
      [680, "\u622A\u6B62\u68C0\u67E5", 680],
    ];
    let ack = false,
      confirmed = false;
    return events
      .sort((a, b) => a[0] - b[0])
      .map(([at, event, stamp]) => {
        if (event === "\u5B8C\u6210\u56DE\u6267") ack = true;
        if (event === "\u89C6\u89C9\u53CD\u9988" && ack && stamp > done && error <= limit)
          confirmed = true;
        return [
          at,
          event,
          stamp,
          ack ? "\u901A\u8FC7" : "\u7B49\u5F85",
          confirmed
            ? "\u901A\u8FC7"
            : at === 680
              ? "\u672A\u6838\u9A8C"
              : ack
                ? "\u7B49\u5F85\u65B0\u8BC1\u636E"
                : "\u7B49\u5F85\u6267\u884C",
        ];
      });
  }`,demos:`function harmonize(speed, a, b, offset) {
    const da = speed / a,
      vb = -speed / 1000;
    return [
      ["A \u589E\u91CF", da, 1000 / a, da * a * 0.1, 0],
      ["B \u901F\u5EA6", vb, 1000 / b, -vb * 1000 * 0.1, (speed * offset) / 1000],
    ];
  }`,diffusion:`function detour(amp, radius, share) {
    return [
      ["\u4E0A\u7ED5", amp],
      ["\u4E0B\u7ED5", -amp],
      ["\u9010\u70B9\u5747\u503C", amp * ((2 * share) / 100 - 1)],
    ].map(([label, h]) => {
      let clearance = Infinity,
        length = 0,
        prev = 0;
      for (let x = 0; x <= 200; x++) {
        const y = h * Math.sin((Math.PI * x) / 200);
        clearance = Math.min(clearance, Math.hypot(x - 100, y) - radius);
        if (x) length += Math.hypot(1, y - prev);
        prev = y;
      }
      return [
        label,
        h,
        clearance,
        length,
        clearance > 0 ? "\u901A\u8FC7" : "\u76F8\u4EA4\u6216\u76F8\u5207",
      ];
    });
  }`,evaluation:`function mix(test, field, a, b) {
    return [
      ["\u7B56\u7565 A", 96, a],
      ["\u7B56\u7565 B", 86, b],
    ].map(([name, seen, novel]) => {
      const rate = (p) => novel + ((seen - novel) * p) / 100;
      return [
        name,
        rate(test),
        rate(field),
        rate(50),
        rate(field) - rate(test),
      ];
    });
  }`};var s={Tag:[["path",{d:"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"}],["circle",{cx:"7.5",cy:"7.5",r:".5",fill:"currentColor"}]],Mouse:[["rect",{x:"5",y:"2",width:"14",height:"20",rx:"7"}],["path",{d:"M12 6v4"}]],Orbit:[["path",{d:"M20.341 6.484A10 10 0 0 1 10.266 21.85"}],["path",{d:"M3.659 17.516A10 10 0 0 1 13.74 2.152"}],["circle",{cx:"12",cy:"12",r:"3"}],["circle",{cx:"19",cy:"5",r:"2"}],["circle",{cx:"5",cy:"19",r:"2"}]],Rotate3d:[["path",{d:"m15.194 13.707 3.814 1.86-1.86 3.814"}],["path",{d:"M16.472 7.528A5 10 0 1 0 13 21.798"}],["path",{d:"M21.798 11A10 5 0 1 0 19 15.57"}]],Crosshair:[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"22",x2:"18",y1:"12",y2:"12"}],["line",{x1:"6",x2:"2",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"6",y2:"2"}],["line",{x1:"12",x2:"12",y1:"22",y2:"18"}]],Scan:[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}]],Terminal:[["path",{d:"M12 19h8"}],["path",{d:"m4 17 6-6-6-6"}]],Cog:[["path",{d:"M11 10.27 7 3.34"}],["path",{d:"m11 13.73-4 6.93"}],["path",{d:"M12 22v-2"}],["path",{d:"M12 2v2"}],["path",{d:"M14 12h8"}],["path",{d:"m17 20.66-1-1.73"}],["path",{d:"m17 3.34-1 1.73"}],["path",{d:"M2 12h2"}],["path",{d:"m20.66 17-1.73-1"}],["path",{d:"m20.66 7-1.73 1"}],["path",{d:"m3.34 17 1.73-1"}],["path",{d:"m3.34 7 1.73 1"}],["circle",{cx:"12",cy:"12",r:"2"}],["circle",{cx:"12",cy:"12",r:"8"}]],Cpu:[["path",{d:"M12 20v2"}],["path",{d:"M12 2v2"}],["path",{d:"M17 20v2"}],["path",{d:"M17 2v2"}],["path",{d:"M2 12h2"}],["path",{d:"M2 17h2"}],["path",{d:"M2 7h2"}],["path",{d:"M20 12h2"}],["path",{d:"M20 17h2"}],["path",{d:"M20 7h2"}],["path",{d:"M7 20v2"}],["path",{d:"M7 2v2"}],["rect",{x:"4",y:"4",width:"16",height:"16",rx:"2"}],["rect",{x:"8",y:"8",width:"8",height:"8",rx:"1"}]],Activity:[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"}]],ScanLine:[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M7 12h10"}]],BrainCircuit:[["path",{d:"M12 13h4"}],["path",{d:"M12 18h6a2 2 0 0 1 2 2v1"}],["path",{d:"M12 8h8"}],["path",{d:"M12 9a4.17 4.17 0 0 1-3 4"}],["path",{d:"M16 8V5a2 2 0 0 1 2-2"}],["path",{d:"M6 18a4 4 0 0 1-2-7.465"}],["path",{d:"M6.004 5.125a4 4 0 0 0-2.526 5.77"}],["path",{d:"M6.294 6.294A3 3 0 1 1 12 5v13a4 4 0 1 1-7.967-.518"}],["circle",{cx:"16",cy:"13",r:".5",fill:"currentColor"}],["circle",{cx:"18",cy:"3",r:".5",fill:"currentColor"}],["circle",{cx:"20",cy:"21",r:".5",fill:"currentColor"}],["circle",{cx:"20",cy:"8",r:".5",fill:"currentColor"}]],Copy:[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]],Download:[["path",{d:"M12 15V3"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{d:"m7 10 5 5 5-5"}]],Search:[["path",{d:"m21 21-4.34-4.34"}],["circle",{cx:"11",cy:"11",r:"8"}]],Bookmark:[["path",{d:"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"}]],ArrowUpRight:[["path",{d:"M7 7h10v10"}],["path",{d:"M7 17 17 7"}]],ArrowRight:[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]],ArrowLeft:[["path",{d:"m12 19-7-7 7-7"}],["path",{d:"M19 12H5"}]],ChevronRight:[["path",{d:"m9 18 6-6-6-6"}]],ChevronLeft:[["path",{d:"m15 18-6-6 6-6"}]],ChevronDown:[["path",{d:"m6 9 6 6 6-6"}]],X:[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]],Play:[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]],Pause:[["rect",{x:"14",y:"3",width:"5",height:"18",rx:"1"}],["rect",{x:"5",y:"3",width:"5",height:"18",rx:"1"}]],RotateCcw:[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]],Expand:[["path",{d:"m15 15 6 6"}],["path",{d:"m15 9 6-6"}],["path",{d:"M21 16v5h-5"}],["path",{d:"M21 8V3h-5"}],["path",{d:"M3 16v5h5"}],["path",{d:"m3 21 6-6"}],["path",{d:"M3 8V3h5"}],["path",{d:"M9 9 3 3"}]],Boxes:[["path",{d:"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3z"}],["path",{d:"m7 16.5-4.74-2.85"}],["path",{d:"m7 16.5 5-3"}],["path",{d:"M7 16.5v5.17"}],["path",{d:"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z"}],["path",{d:"m17 16.5-5-3"}],["path",{d:"m17 16.5 4.74-2.85"}],["path",{d:"M17 16.5v5.17"}],["path",{d:"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0z"}],["path",{d:"M12 8 7.26 5.15"}],["path",{d:"m12 8 4.74-2.85"}],["path",{d:"M12 13.5V8"}]],Menu:[["path",{d:"M4 5h16"}],["path",{d:"M4 12h16"}],["path",{d:"M4 19h16"}]],Check:[["path",{d:"M20 6 9 17l-5-5"}]],Home:[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]],Layers:[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]],BookOpen:[["path",{d:"M12 5v16"}],["path",{d:"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"}]],Route:[["path",{d:"M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15"}],["circle",{cx:"18",cy:"19",r:"3"}],["circle",{cx:"6",cy:"5",r:"3"}]],Grid2X2:[["path",{d:"M12 3v18"}],["path",{d:"M3 12h18"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}]],Rows3:[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M21 9H3"}],["path",{d:"M21 15H3"}]],Plus:[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]],Minus:[["path",{d:"M5 12h14"}]],Box:[["path",{d:"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"}],["path",{d:"m3.3 7 8.7 5 8.7-5"}],["path",{d:"M12 22V12"}]],FlaskConical:[["path",{d:"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"}],["path",{d:"M6.453 15h11.094"}],["path",{d:"M8.5 2h7"}]],Map:[["path",{d:"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"}],["path",{d:"M15 5.764v15"}],["path",{d:"M9 3.236v15"}]],Network:[["rect",{x:"16",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"2",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"9",y:"2",width:"6",height:"6",rx:"1"}],["path",{d:"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"}],["path",{d:"M12 12V8"}]],Target:[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"6"}],["circle",{cx:"12",cy:"12",r:"2"}]],Lightbulb:[["path",{d:"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"}],["path",{d:"M9 18h6"}],["path",{d:"M10 22h4"}]],Link:[["path",{d:"m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13"}],["path",{d:"m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11"}],["path",{d:"m9 15 6-6"}]],RefreshCw:[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{d:"M8 16H3v5"}]],ListFilter:[["path",{d:"M2 5h20"}],["path",{d:"M6 12h12"}],["path",{d:"M9 19h6"}]],SlidersHorizontal:[["path",{d:"M10 5H3"}],["path",{d:"M12 19H3"}],["path",{d:"M14 3v4"}],["path",{d:"M16 17v4"}],["path",{d:"M21 12h-9"}],["path",{d:"M21 19h-5"}],["path",{d:"M21 5h-7"}],["path",{d:"M8 10v4"}],["path",{d:"M8 12H3"}]],CircleCheck:[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m16 9-5.5 5.5L8 12"}]],Share2:[["circle",{cx:"18",cy:"5",r:"3"}],["circle",{cx:"6",cy:"12",r:"3"}],["circle",{cx:"18",cy:"19",r:"3"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49"}]],Maximize:[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]],Minimize:[["path",{d:"M8 3v3a2 2 0 0 1-2 2H3"}],["path",{d:"M21 8h-3a2 2 0 0 1-2-2V3"}],["path",{d:"M3 16h3a2 2 0 0 1 2 2v3"}],["path",{d:"M16 21v-3a2 2 0 0 1 2-2h3"}]],MousePointer2:[["path",{d:"M13.97 15.76a3 3 0 0 1 1.8-1.8l5.71-2.08a1 1 0 0 0-.1-1.8l-17-7a1 1 0 0 0-1.3 1.3l7 17a1 1 0 0 0 1.86-.04z"}]],Move3d:[["path",{d:"M5 3v16h16"}],["path",{d:"m5 19 6-6"}],["path",{d:"m2 6 3-3 3 3"}],["path",{d:"m18 16 3 3-3 3"}]],Command:[["path",{d:"M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"}]],Compass:[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"}]],Star:[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"}]],Eye:[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]],Undo2:[["path",{d:"M9 14 4 9l5-5"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"}]],Redo2:[["path",{d:"m15 14 5-5-5-5"}],["path",{d:"M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13"}]],FileUp:[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{d:"M12 12v6"}],["path",{d:"m15 15-3-3-3 3"}]],FileDown:[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{d:"M12 18v-6"}],["path",{d:"m9 15 3 3 3-3"}]],Axis3d:[["path",{d:"M13.5 10.5 15 9"}],["path",{d:"M4 4v15a1 1 0 0 0 1 1h15"}],["path",{d:"M4.293 19.707 6 18"}],["path",{d:"m9 15 1.5-1.5"}]],Waypoints:[["path",{d:"m10.586 5.414-5.172 5.172"}],["path",{d:"m18.586 13.414-5.172 5.172"}],["path",{d:"M6 12h12"}],["circle",{cx:"12",cy:"20",r:"2"}],["circle",{cx:"12",cy:"4",r:"2"}],["circle",{cx:"20",cy:"12",r:"2"}],["circle",{cx:"4",cy:"12",r:"2"}]],Settings2:[["path",{d:"M14 17H5"}],["path",{d:"M19 7h-9"}],["circle",{cx:"17",cy:"17",r:"3"}],["circle",{cx:"7",cy:"7",r:"3"}]],Tags:[["path",{d:"M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z"}],["path",{d:"M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193"}],["circle",{cx:"10.5",cy:"6.5",r:".5",fill:"currentColor"}]],Trash2:[["path",{d:"M10 11v6"}],["path",{d:"M14 11v6"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{d:"M3 6h18"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]],ChevronUp:[["path",{d:"m18 15-6-6-6 6"}]],Wrench:[["path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"}]],FileJson:[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{d:"M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1"}],["path",{d:"M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1"}]]};export{e as a,s as b};
