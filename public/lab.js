// Yibai Studio x ActionBridge Labs — Interactive STEM Lab v6.5 (24-Model Milestone 60fps Sandbox & 8-Check LaTeX Drift Linter)

const THEMES = {
  dark: {
    name: 'Dark Cinema',
    isDark: true,
    bg: '#050814',
    bgGlow: '#0c1834',
    grid: 'rgba(30, 58, 108, 0.28)',
    hud: '#080e1f',
    card: '#0a1124',
    cardWell: '#070d1f',
    border: '#1e293b',
    cyan: '#38bdf8',
    cyanSoft: '#7dd3fc',
    amber: '#f59e0b',
    amberSoft: '#fbbf24',
    emerald: '#34d399',
    rose: '#f43f5e',
    text: '#f8fafc',
    muted: '#94a3b8',
    axis: '#475569'
  },
  paper: {
    name: 'Lecture Paper',
    isDark: false,
    bg: '#faf7f0',
    bgGlow: '#f0ebe0',
    grid: 'rgba(148, 163, 184, 0.24)',
    hud: '#f3efe5',
    card: '#ffffff',
    cardWell: '#f8f6ef',
    border: '#d6d0c2',
    cyan: '#0f4c81',
    cyanSoft: '#1d6fa5',
    amber: '#b45309',
    amberSoft: '#d97706',
    emerald: '#0b6343',
    rose: '#b91c1c',
    text: '#0f172a',
    muted: '#475569',
    axis: '#64748b'
  }
};

const SAMPLE_TOPOLOGICAL_LATEX = String.raw`\documentclass[aps,prb,twocolumn]{revtex4-2}
\begin{document}
\title{Chiral Symmetry Breaking & Topological Crossover in Driven Tight-Binding Chains}

We analyze a 1D tight-binding Bloch Hamiltonian $H(\mathbf{k})$ with intracellular hopping $v$, intercell coupling $w$, and Peierls phase $\phi$ at temperature $T$. In the chiral limit, the bulk energy $E_{\mathrm{tot}}$ satisfies:
\begin{equation}
  \sigma_z H(\vec{k}) \sigma_z = -H(\mathbf{k}) + E_{tot} \cos\varphi
\end{equation}

To evaluate the Berry-Zak winding phase across the Brillouin zone and non-equilibrium thermal propagator, we integrate:
\begin{align}
  \nu &= \frac{1}{2\pi i} \int_{0}^{2\pi} \left( \frac{d h(k)}{dk} dk + [H, \sigma_z \right. \\
  Z &= e^{-E/T} + i\partial_t \psi + \sum_{n=1}^{N} \frac{a_n b_n c_n d_n + e_n f_n g_n h_n + p_n q_n r_n s_n + u_n v_n w_n x_n + y_n z_n \alpha_n \beta_n + \gamma_n \delta_n \epsilon_n \zeta_n + \eta_n \theta_n \kappa_n \lambda_n + \mu_n \nu_n \xi_n \rho_n}{1 + \lambda_n^2}
\end{align}

Compare against Eq.~\eqref{eq:ssh_chiral} using natural scales $\hbar\omega = 12 meV$. Unclosed inline energy check: $E_{\mathrm{gap}} = 2|v - w|
\end{document}`;

const SAMPLE_CLEAN_LATEX = String.raw`\documentclass[aps,prb,twocolumn]{revtex4-2}
\begin{document}
We study a 1D Su-Schrieffer-Heeger chain with hopping amplitudes $v$ and $w$, wavevector $\mathbf{k}$, off-diagonal block $h(k) = v + w e^{-\mathrm{i}k}$, and reduced Planck constant $\hbar$.
The chiral symmetry of the Hamiltonian $H(\mathbf{k})$ follows
\begin{equation}
  \sigma_z H(\mathbf{k}) \sigma_z = -H(\mathbf{k}), \label{eq:ssh_chiral}
\end{equation}
while the topological winding invariant is computed via
\begin{equation}
  \nu = \frac{1}{2\pi \mathrm{i}} \int_{0}^{2\pi} \left[ h^{-1}(k) \frac{\mathrm{d} h(k)}{\mathrm{d} k} \right] \,\mathrm{d}k. \label{eq:winding}
\end{equation}
Equations~\eqref{eq:ssh_chiral} and~\eqref{eq:winding} yield gap $E_{\mathrm{gap}} = 2|v - w|$ and evolution $\mathrm{i}\hbar \partial_t \psi = H\psi$.
\end{document}`;

const OFFER_CATALOG = {
  pack01: {
    url: 'https://yibai4.gumroad.com/l/zndgil',
    cta: 'Get Pack 01 v3.0 ($19 w/ EARLY19)'
  },
  pack02: {
    url: 'https://yibai4.gumroad.com/l/lekie',
    cta: 'Get Pack 02 v3.0 SymPy Suite ($24)'
  },
  pack03: {
    url: 'https://yibai4.gumroad.com/l/nvhfdx',
    cta: 'Get Pack 03 Visual Algorithms ($14 w/ ALGO14)'
  },
  pack04: {
    url: 'https://yibai4.gumroad.com/l/evgdqu',
    cta: 'Get Pack 04 Calculus & Conics Kit ($14 w/ CALC14)'
  },
  pack05: {
    url: 'https://yibai4.gumroad.com/l/gngmvv',
    cta: 'Get Pack 05 72-Anim PPTX Decks ($9 w/ DECK9)'
  },
  pack06: {
    url: 'https://yibai4.gumroad.com/l/wzhtph',
    cta: 'Get Pack 06 v6.0 ($19 w/ MCP19)'
  },
  migration_sprint: {
    url: 'https://yibai4.gumroad.com/l/tzjabr',
    cta: 'Book 48h Migration Sprint ($149)'
  },
  bundle_all: {
    url: 'https://yibai4.gumroad.com/l/hrtmnw',
    cta: 'Get Mega-Bundle v5.0 ($45 w/ BUNDLE45)'
  },
  custom_anim: {
    url: 'https://yibai4.gumroad.com/l/kodakm',
    cta: 'Order 48h Custom Animation ($79 / $149)'
  }
};

const MODEL_META = {
  photonic: {
    title: 'Photonic Time-Reflection Boundary',
    tag: '01 · PHOTONIC METAMATERIALS',
    desc: 'Instantaneous refractive index jump n₁ → n₂ conserves spatial wavevector k while splitting the pulse into forward refracted (+v₂) and time-reversed echo (−v₂) modes.',
    actionLabel: 'Trigger Jump at t = t₀',
    offerKey: 'pack01'
  },
  joukowsky: {
    title: 'Joukowsky Airfoil Vortex Lift',
    tag: '02 · AERODYNAMIC CONFORMAL FLOW',
    desc: 'Conformal circle-to-airfoil mapping z = ζ + a²/ζ with real-time particle streamlines, circulation Γ, and Kutta trailing-edge smoothness.',
    actionLabel: 'Snap Γ to Kutta Condition',
    offerKey: 'pack01'
  },
  calculus: {
    title: 'Calculus Shifted Extrema & Conic Chord',
    tag: '03 · ANALYTIC SYMMETRY & CONIC OPTICS',
    desc: 'Twin geometric proof: asymmetric convex folding proving x₁ + x₂ > 2x₀ paired with live conic focal chord harmonic invariance 1/|AF| + 1/|BF| = 2/(ep).',
    actionLabel: 'Sweep Tangent & Chord',
    offerKey: 'pack04'
  },
  dct: {
    title: '8×8 2D Cosine Basis (JPEG Wave Explorer)',
    tag: '04 · ORTHONORMAL DCT-II DECOMPOSITION',
    desc: 'Zig-zag accumulation of K = 1..64 orthonormal 2D cosine basis waves reconstructing target signals with live spectral energy and PSNR telemetry.',
    actionLabel: 'Replay K = 1 → 64 Sweep',
    offerKey: 'pack03'
  },
  bloch: {
    title: 'Quantum Bloch Sphere & Lindblad Decoherence',
    tag: '05 · OPEN QUANTUM SYSTEMS',
    desc: 'Real-time Bloch vector r(t) under Rabi precession Ω, energy relaxation γ₁ (1/T₁), and pure dephasing γ_φ (1/T₂*), paired with live purity Tr(ρ²) and coherence |ρ₀₁| decay.',
    actionLabel: 'Restart Pulse Evolution',
    offerKey: 'pack03'
  },
  ssh: {
    title: '1D Topological SSH Winding & Edge Zero-Modes',
    tag: '06 · TOPOLOGICAL CONDENSED MATTER',
    desc: 'Momentum-space Bloch loop (d_x(k), d_y(k)) coupled to an exact N=16 open-chain real-space Jacobi eigensolver revealing protected mid-gap edge modes when w > v.',
    actionLabel: 'Toggle Trivial ↔ Topological',
    offerKey: 'pack02'
  },
  hofstadter: {
    title: 'Hofstadter Butterfly & Magnetic Subband Chern Gaps',
    tag: '07 · FRACTAL QUANTUM HALL SPECTRUM',
    desc: 'Exact Harper equation Jacobi eigenspectrum E(α) across rational flux α = p/q (q = 2..18) revealing the iconic self-similar fractal butterfly and TKNN Diophantine Chern integers.',
    actionLabel: 'Cycle Magic Flux p/q',
    offerKey: 'pack02'
  },
  ecc: {
    title: 'Elliptic Curve Cryptography & Chord-Tangent Group Law',
    tag: '08 · PUBLIC-KEY ARITHMETIC & ECDLP',
    desc: 'Real Weierstrass curve y² = x³ + ax + b with live discriminant Δ = −16(4a³+27b²), animated chord-and-tangent point addition P + Q = R, scalar multiplication 1P..kP, and toy F₂₃ scatter preview.',
    actionLabel: 'Replay P + Q → kP Steps',
    offerKey: 'pack03'
  },
  mohr: {
    title: "Mohr's Circle & Euler Column Buckling",
    tag: '09 · SOLID MECHANICS & STABILITY',
    desc: '2D plane-stress transformation (σ_x, σ_y, τ_xy) → principal stresses (σ₁, σ₂, τ_max, 2θ_p) with rotated stress element vectors coupled to an Euler pinned-pinned column buckling curve (P_cr = π²EI/(KL)²).',
    actionLabel: 'Snap θ to Principal Angle θ_p',
    offerKey: 'pack01'
  },
  saddle: {
    title: 'Neural Saddle Point Escape (SGD vs. Heavy-Ball)',
    tag: '10 · NON-CONVEX ML OPTIMIZATION',
    desc: 'Contour landscape f(x,y) = x² − y² + 0.15(x⁴ + y⁴) comparing vanilla SGD stalling near the saddle (0, 0) against Polyak Heavy-Ball momentum escaping rapidly to the twin global minima.',
    actionLabel: 'Replay Race from Step 0',
    offerKey: 'pack03'
  },
  double_pendulum: {
    title: 'Chaotic Double Pendulum & Lyapunov Divergence',
    tag: '11 · NONLINEAR CHAOS & RK4 DYNAMICS',
    desc: 'Twin RK4 double pendulums launched Δθ₀ = 0.001 rad apart revealing exponential sensitivity to initial conditions via live log₁₀|Δθ(t)| divergence, finite-time Lyapunov exponent λ, and mechanical energy conservation |ΔE/E₀|.',
    actionLabel: 'Restart Twin Drop (Δθ₀ = 0.001)',
    offerKey: 'pack01'
  },
  fourier_epicycles: {
    title: 'Complex Fourier Epicycles Drawing Engine',
    tag: '12 · HARMONIC ANALYSIS & DFT PHASORS',
    desc: 'Interactive N-harmonic rotating complex phasor chain (N = 1..32) tracing closed parametric and polygonal contours with live |c_k| amplitude spectrum and exact Parseval RMS reconstruction error.',
    actionLabel: 'Clear & Redraw Trace',
    offerKey: 'pack01'
  },
  lorenz_attractor: {
    title: 'Lorenz Strange Attractor Chaos (Twin RK4)',
    tag: '13 · LORENZ CHAOS & TWIN RK4',
    desc: 'Twin-trajectory RK4 integration of dx/dt = σ(y−x), dy/dt = x(ρ−z)−y, dz/dt = xy−βz launched Δx₀ apart, showing 3D rotating attractor wings, live log₁₀‖Δr(t)‖ butterfly divergence, and Lyapunov exponent λ.',
    actionLabel: 'Restart Twin Drop (Δx₀)',
    offerKey: 'pack01'
  },
  wave_interference: {
    title: '2D Double-Slit Optical & Quantum Wave Interference',
    tag: '14 · COHERENT OPTICS & DECOHERENCE',
    desc: 'Real-time 2D coherent wave field emerging from twin slits with spectral wavelength λ (400–700 nm), slit separation d (μm), screen distance L (cm), and which-path visibility V modulating I(y) = I₀·sinc²(πay/λL)·[1 + V·cos(2πdy/λL)]/2.',
    actionLabel: 'Toggle V = 1.0 ↔ V = 0.0',
    offerKey: 'pack01'
  },
  black_hole_lensing: {
    title: 'Schwarzschild Gravitational Lensing & Photon Sphere',
    tag: '15 · GENERAL RELATIVITY & NULL GEODESICS',
    desc: 'RK4 null-geodesic ray tracing solving the Binet equation u″ + u = (3/2)r_s u² around a Schwarzschild black hole with event horizon r_s, photon sphere r_ph = 1.5 r_s, critical capture radius b_c = (3√3/2)r_s, tilted accretion disk, and warped Einstein ring sky view.',
    actionLabel: 'Snap y_s → 0 (Einstein Ring)',
    offerKey: 'pack01'
  },
  coupled_oscillators: {
    title: 'Coupled Harmonic Oscillators, Normal Modes & Beats',
    tag: '16 · NORMAL MODES & ENERGY BEATS',
    desc: 'Real-time RK4 two-mass, three-spring rig with spring constant k, coupling stiffness k_c, damping γ, and initial mode mix α (−1 anti-phase, 0 single-mass beat, +1 in-phase), displaying physical x₁/x₂ beat envelopes alongside decoupled normal modes q₊, q₋.',
    actionLabel: 'Cycle Mode: Beat → In-Phase → Anti-Phase',
    offerKey: 'pack01'
  },
  maxwell_em_wave: {
    title: '1D Maxwell EM Wave Propagation (Yee-Grid FDTD)',
    tag: '17 · MAXWELL FDTD & FRESNEL OPTICS',
    desc: 'Real-time 1D staggered Yee-grid FDTD solver (E_z, H_y leapfrog) with 1st-order Mur absorbing boundary conditions and a TFSF source launching CW or Gaussian pulses across a dielectric slab (n₂, width d), paired with exact Fresnel R, T, R+T energy checks and Snell critical/Brewster angles.',
    actionLabel: 'Toggle CW ↔ Gaussian Pulse',
    offerKey: 'pack01'
  },
  quantum_harmonic_oscillator: {
    title: 'Quantum Harmonic Oscillator & Coherent Wavepacket',
    tag: '18 · QUANTUM HERMITE & COHERENT STATES',
    desc: 'Exact analytical eigenstates ψ_n(x,t) (n = 0..6 Hermite-Gaussian) and Glauber coherent wavepackets |α(t)⟩ inside V(x) = ½mω²x² (ħ = m = 1), displaying |ψ(x,t)|², Re/Im phase waves, Fock occupation spectrum, phase-space 1-σ ellipse, and live Δx·Δp/ħ Heisenberg uncertainty check.',
    actionLabel: 'Toggle Eigenstate |n⟩ ↔ Coherent |α⟩',
    offerKey: 'pack03'
  },
  navier_stokes_vortex: {
    title: '2D Lamb-Oseen Vortex Dipole & Co-Rotating Pair Merger',
    tag: '19 · NAVIER-STOKES LAMB-OSEEN VORTICITY',
    desc: 'Exact Lamb-Oseen Gaussian viscous core diffusion r_c(t) = √(r_c0² + 4νt) coupled with RK4 regularized Biot-Savart mutual advection. Switch between translating vortex dipoles (Γ₂ = −Γ₁) and co-rotating merging pairs (Γ₂ = +Γ₁) with live vorticity heatmap, velocity streamlines, exact enstrophy Z(t), and midline ω(s) cross-section.',
    actionLabel: 'Toggle Dipole ↔ Co-Rotating',
    offerKey: 'pack01'
  },
  schrodinger_tunneling: {
    title: '1D Quantum Barrier Tunneling (Unitary Split-Step Fourier)',
    tag: '20 · UNITARY SCHRÖDINGER TUNNELING',
    desc: 'Norm-preserving 1D Strang Split-Step Fourier solver (|norm − 1| < 10⁻¹³) launching a Gaussian wavepacket against a rectangular potential barrier V₀ of width a (ħ = m = 1). Inspect live interference fringes, evanescent barrier decay, R + B + T = 1.0000 unitarity, exact Ramsauer/tunneling T(E), and WKB analytic comparison.',
    actionLabel: 'Launch Pulse (t = 0)',
    offerKey: 'pack03'
  },
  kepler_three_body: {
    title: '2D Symplectic Three-Body Choreography (Velocity-Verlet)',
    tag: '21 · SYMPLECTIC THREE-BODY ORBITS',
    desc: 'Second-order symplectic Velocity-Verlet integrator (G = 1) comparing exact Moore–Chenciner–Montgomery Figure-8 choreography, Sun–Earth–Trojan L4/L5 Lagrange equilibrium, and a perturbed binary slingshot. Adjust mass perturbation δm, speed scale, and trail length while monitoring bounded energy drift |ΔE/E₀|, angular momentum L_z, and live K/U/E energy balance.',
    actionLabel: 'Cycle Preset: Fig-8 → Trojan → Slingshot',
    offerKey: 'pack01'
  },
  ising_2d_phase_transition: {
    title: '2D Metropolis Monte Carlo Ising Ferromagnet (48×48)',
    tag: '22 · 2D ISING PHASE TRANSITION',
    desc: 'Periodic 48×48 square-lattice Ising model (J = 1) simulated via Metropolis single-spin-flip sweeps across the exact Onsager critical point T_c = 2/ln(1+√2) ≈ 2.269185. Explore critical slowing down, fractal domain walls, external field h biasing, live |M| vs Onsager exact spontaneous magnetization M_exact(T), and magnetic susceptibility χ.',
    actionLabel: 'Randomize Spins',
    offerKey: 'pack02'
  },
  foucault_pendulum_coriolis: {
    title: 'Foucault Pendulum & Rotating-Frame Coriolis Precession',
    tag: '23 · FOUCAULT PENDULUM & CORIOLIS',
    desc: 'RK4 integration of a pendulum in Earth’s rotating frame (ẍ = −ω₀²x + 2ω_z ẏ, ÿ = −ω₀²y − 2ω_z ẋ). Drag latitude φ across −90° to +90° to observe hemisphere precession sign reversal, rosette trails, live Coriolis force vector F_c = −2m(Ω × v), angular velocity ω_z = Ω sin φ, and exact precession period T = 24h / |sin φ|.',
    actionLabel: 'Cycle City Latitude',
    offerKey: 'pack01'
  },
  navier_stokes_karman_vortex: {
    title: '2D Kármán Vortex Street (D2Q9 Lattice-Boltzmann CFD)',
    tag: '24 · D2Q9 KÁRMÁN VORTEX STREET',
    desc: 'Real-time 2D D2Q9 BGK Lattice-Boltzmann fluid solver (128×56) around a cylindrical obstacle showing alternating vortex shedding above Re_c ≈ 47. Adjust Reynolds number Re to inspect the smooth cyan/amber diverging vorticity heatmap, wake transverse velocity probe u_y(t), live shedding frequency f, and Strouhal number St = fD/U₀ vs empirical Roshko relation.',
    actionLabel: 'Cycle Re Regime',
    offerKey: 'pack03'
  }
};

const MODEL_EQUATIONS = {
  photonic: String.raw`\begin{equation}\label{eq:photonic-time-reflection}
\frac{\partial^2 E}{\partial t^2} - \frac{c^2}{n(t)^2}\frac{\partial^2 E}{\partial x^2} = 0, \qquad k = n_1 \frac{\omega_1}{c} = n_2 \frac{\omega_2}{c}, \qquad \frac{E_{\mathrm{r}}}{E_{\mathrm{i}}} = \frac{n_1 - n_2}{2n_2}
\end{equation}`,
  joukowsky: String.raw`\begin{equation}\label{eq:joukowsky-lift}
z = \zeta + \frac{a^2}{\zeta}, \qquad W(\zeta) = U_\infty\left(\zeta + \frac{R^2}{\zeta}\right) + \frac{\mathrm{i}\Gamma}{2\pi}\ln\zeta, \qquad L' = \rho U_\infty \Gamma
\end{equation}`,
  calculus: String.raw`\begin{equation}\label{eq:conic-focal-chord}
\frac{1}{|AF|} + \frac{1}{|BF|} = \frac{2}{ep}, \qquad x_1 + x_2 > 2x_0 \;\text{ for }\; f''(x) > 0,\; f'''(x) < 0
\end{equation}`,
  dct: String.raw`\begin{equation}\label{eq:dct2-basis}
F(u,v) = \frac{1}{4}\alpha(u)\alpha(v)\sum_{x=0}^{7}\sum_{y=0}^{7} f(x,y)\cos\!\left[\frac{(2x+1)u\pi}{16}\right]\cos\!\left[\frac{(2y+1)v\pi}{16}\right]
\end{equation}`,
  bloch: String.raw`\begin{equation}\label{eq:bloch-lindblad}
\frac{\mathrm{d}\rho}{\mathrm{d}t} = -\frac{\mathrm{i}}{\hbar}[H, \rho] + \gamma_1 \mathcal{D}[\sigma_-]\rho + \frac{\gamma_\varphi}{2}\mathcal{D}[\sigma_z]\rho, \qquad \frac{1}{T_2^*} = \frac{1}{2T_1} + \gamma_\varphi
\end{equation}`,
  ssh: String.raw`\begin{equation}\label{eq:ssh-winding}
H(k) = (v + w\cos k)\sigma_x + (w\sin k)\sigma_y, \qquad \nu = \frac{1}{2\pi\mathrm{i}}\int_{0}^{2\pi} h^{-1}(k)\frac{\mathrm{d}h(k)}{\mathrm{d}k}\,\mathrm{d}k
\end{equation}`,
  hofstadter: String.raw`\begin{equation}\label{eq:harper-hofstadter}
\psi_{n+1} + \psi_{n-1} + 2\cos(2\pi\alpha n + k_y)\psi_n = E\psi_n, \qquad \alpha = \frac{p}{q}
\end{equation}`,
  ecc: String.raw`\begin{equation}\label{eq:weierstrass-ecc}
y^2 = x^3 + ax + b, \qquad \Delta = -16(4a^3 + 27b^2) \neq 0, \qquad R = P \oplus Q
\end{equation}`,
  mohr: String.raw`\begin{equation}\label{eq:mohr-euler}
\sigma_{1,2} = \frac{\sigma_x + \sigma_y}{2} \pm \sqrt{\left(\frac{\sigma_x - \sigma_y}{2}\right)^2 + \tau_{xy}^2}, \qquad P_{\mathrm{cr}} = \frac{\pi^2 EI}{(KL)^2}
\end{equation}`,
  saddle: String.raw`\begin{equation}\label{eq:polyak-heavy-ball}
f(x,y) = x^2 - y^2 + 0.15(x^4 + y^4), \qquad \mathbf{v}_{t+1} = \beta\mathbf{v}_t - \eta\nabla f(\mathbf{x}_t), \qquad \mathbf{x}_{t+1} = \mathbf{x}_t + \mathbf{v}_{t+1}
\end{equation}`,
  double_pendulum: String.raw`\begin{equation}\label{eq:double-pendulum-lyapunov}
\frac{\mathrm{d}}{\mathrm{d}t}\frac{\partial L}{\partial \dot{\theta}_i} - \frac{\partial L}{\partial \theta_i} = 0, \qquad \lambda = \lim_{t\to\infty}\frac{1}{t}\ln\frac{|\Delta\theta(t)|}{|\Delta\theta_0|}
\end{equation}`,
  fourier_epicycles: String.raw`\begin{equation}\label{eq:fourier-epicycles}
z(t) = \sum_{k=-N}^{N} c_k e^{\mathrm{i}2\pi k t / T}, \qquad c_k = \frac{1}{M}\sum_{n=0}^{M-1} z_n e^{-\mathrm{i}2\pi k n / M}
\end{equation}`,
  lorenz_attractor: String.raw`\begin{equation}\label{eq:lorenz-system}
\frac{\mathrm{d}x}{\mathrm{d}t} = \sigma(y - x), \qquad \frac{\mathrm{d}y}{\mathrm{d}t} = x(\rho - z) - y, \qquad \frac{\mathrm{d}z}{\mathrm{d}t} = xy - \beta z
\end{equation}`,
  wave_interference: String.raw`\begin{equation}\label{eq:double-slit-visibility}
I(y) = \frac{I_0}{2}\,\operatorname{sinc}^2\!\left(\frac{\pi a y}{\lambda L}\right)\left[1 + V\cos\!\left(\frac{2\pi d y}{\lambda L}\right)\right]
\end{equation}`,
  black_hole_lensing: String.raw`\begin{equation}\label{eq:schwarzschild-binet}
\frac{\mathrm{d}^2 u}{\mathrm{d}\phi^2} + u = \frac{3}{2}r_s u^2, \qquad r_{\mathrm{ph}} = \frac{3}{2}r_s, \qquad b_c = \frac{3\sqrt{3}}{2}r_s
\end{equation}`,
  coupled_oscillators: String.raw`\begin{equation}\label{eq:coupled-normal-modes}
m\ddot{x}_{1,2} = -kx_{1,2} - k_c(x_{1,2} - x_{2,1}) - \gamma\dot{x}_{1,2}, \qquad \omega_+ = \sqrt{\frac{k}{m}}, \qquad \omega_- = \sqrt{\frac{k + 2k_c}{m}}
\end{equation}`,
  maxwell_em_wave: String.raw`\begin{equation}\label{eq:maxwell-1d-fdtd}
\varepsilon\frac{\partial E_z}{\partial t} = \frac{\partial H_y}{\partial x}, \qquad \mu_0\frac{\partial H_y}{\partial t} = \frac{\partial E_z}{\partial x}, \qquad R = \left(\frac{n_1 - n_2}{n_1 + n_2}\right)^2
\end{equation}`,
  quantum_harmonic_oscillator: String.raw`\begin{equation}\label{eq:qho-eigenstate}
\psi_n(x,t) = \frac{1}{\sqrt{2^n n!}}\left(\frac{m\omega}{\pi\hbar}\right)^{1/4} H_n\!\left(\sqrt{\frac{m\omega}{\hbar}}x\right) e^{-\frac{m\omega}{2\hbar}x^2 - \mathrm{i}(n+\frac{1}{2})\omega t}
\end{equation}`,
  navier_stokes_vortex: String.raw`\begin{equation}\label{eq:lamb-oseen-vortex}
\omega(r,t) = \frac{\Gamma}{4\pi\nu t + \pi r_{c0}^2}\exp\!\left(-\frac{r^2}{r_{c0}^2 + 4\nu t}\right), \qquad r_c(t) = \sqrt{r_{c0}^2 + 4\nu t}
\end{equation}`,
  schrodinger_tunneling: String.raw`\begin{equation}\label{eq:schrodinger-tunneling}
\mathrm{i}\hbar\frac{\partial\psi}{\partial t} = -\frac{\hbar^2}{2m}\frac{\partial^2\psi}{\partial x^2} + V(x)\psi, \qquad T_{\mathrm{WKB}} \approx \exp\!\left(-\frac{2a}{\hbar}\sqrt{2m(V_0 - E)}\right)
\end{equation}`,
  kepler_three_body: String.raw`\begin{equation}\label{eq:three-body-newton}
\ddot{\mathbf{r}}_i = -G\sum_{j \neq i}\frac{m_j(\mathbf{r}_i - \mathbf{r}_j)}{|\mathbf{r}_i - \mathbf{r}_j|^3}, \qquad E = \sum_i \frac{1}{2}m_i|\dot{\mathbf{r}}_i|^2 - G\sum_{i<j}\frac{m_i m_j}{|\mathbf{r}_i - \mathbf{r}_j|}
\end{equation}`,
  ising_2d_phase_transition: String.raw`\begin{equation}\label{eq:ising-onsager}
H = -J\sum_{\langle i,j\rangle} s_i s_j - h\sum_i s_i, \qquad T_c = \frac{2J}{k_B \ln(1 + \sqrt{2})}, \qquad M(T) = \left[1 - \sinh^{-4}\!\left(\frac{2J}{k_B T}\right)\right]^{1/8}
\end{equation}`,
  foucault_pendulum_coriolis: String.raw`\begin{equation}\label{eq:foucault-coriolis}
\ddot{x} = -\omega_0^2 x + 2\Omega\sin\varphi\,\dot{y}, \qquad \ddot{y} = -\omega_0^2 y - 2\Omega\sin\varphi\,\dot{x}, \qquad T_{\mathrm{prec}} = \frac{24\,\mathrm{h}}{|\sin\varphi|}
\end{equation}`,
  navier_stokes_karman_vortex: String.raw`\begin{equation}\label{eq:karman-lbm-strouhal}
f_i(\mathbf{x} + \mathbf{c}_i\Delta t, t + \Delta t) = f_i(\mathbf{x}, t) - \frac{1}{\tau}\left[f_i - f_i^{\mathrm{eq}}\right], \qquad \mathrm{Re} = \frac{U_0 D}{\nu}, \qquad \mathrm{St} = \frac{fD}{U_0}
\end{equation}`
};

const state = {
  activeTab: 'sandbox',
  activeModel: 'photonic',
  themeKey: 'dark',
  playing: true,
  lastTs: 0,
  elapsed: 0,
  recording: false,
  photonic: {
    n2Ratio: 2.0,
    k0: 4.6,
    simTime: 2.4,
    tJump: 4.0,
    tMax: 9.0
  },
  joukowsky: {
    alphaDeg: 10.0,
    gamma: 4.15,
    particleCount: 140,
    particles: [],
    bgCanvas: null,
    bgCacheKey: ''
  },
  calculus: {
    x0: 0.5,
    ecc: 0.72,
    tangentT: 1.1,
    sweeping: false
  },
  dct: {
    kWaves: 14,
    pattern: 'interferogram',
    sweepAccum: 0,
    autoSweep: false,
    cacheKey: '',
    cache: null,
    tileCanvasesDark: null,
    tileCanvasesPaper: null
  },
  bloch: {
    omega: 3.4,
    gamma1: 0.22,
    gammaPhi: 0.35,
    simTime: 2.2,
    tMax: 10.0
  },
  ssh: {
    v: 0.65,
    w: 1.45,
    mz: 0.0,
    kCursor: 0.8,
    cacheKey: '',
    cache: null
  },
  hofstadter: {
    q: 8,
    p: 3,
    t2Ratio: 1.0,
    kyPhase: 0.35,
    presetIdx: 0,
    cacheKey: '',
    cache: null,
    bgCanvas: null,
    bgCacheKey: ''
  },
  ecc: {
    a: -1.0,
    b: 1.0,
    xP: -0.8,
    k: 4,
    animTime: 0.0
  },
  mohr: {
    sigmaX: 65,
    sigmaY: -25,
    tauXY: 42,
    thetaDeg: -18,
    loadRatio: 0.88,
    slenderness: 110,
    phase: 0.0
  },
  saddle: {
    lr: 0.08,
    beta: 0.86,
    y0: 0.03,
    x0: 1.75,
    animStep: 0.0,
    maxSteps: 160,
    bgCanvas: null,
    bgCacheKey: '',
    trajKey: '',
    trajCache: null
  },
  double_pendulum: {
    m2Ratio: 1.0,
    l2Ratio: 1.0,
    g: 9.8,
    deltaTheta0: 0.001,
    simTime: 0.0,
    tMax: 24.0,
    e0A: 0,
    e0B: 0,
    a: { th1: 2.15, th2: 2.40, w1: 0, w2: 0 },
    b: { th1: 2.151, th2: 2.40, w1: 0, w2: 0 },
    trailA: [],
    trailB: [],
    history: []
  },
  fourier_epicycles: {
    nHarmonics: 12,
    shape: 'trefoil',
    speed: 0.85,
    phase: 0.0,
    trace: [],
    cacheKey: '',
    cache: null
  },
  lorenz_attractor: {
    sigma: 10.0,
    rho: 28.0,
    beta: 2.667,
    yawDeg: 32,
    logDx0: -4.0,
    simTime: 0.0,
    tMax: 45.0,
    a: { x: 1.0, y: 1.0, z: 20.0 },
    b: { x: 1.0001, y: 1.0, z: 20.0 },
    trailA: [],
    trailB: [],
    history: [],
    lastHistT: -1.0,
    lastTrailT: -1.0
  },
  wave_interference: {
    lambdaNm: 532,
    dUm: 100,
    LCm: 100,
    visibility: 1.0,
    phase: 0.0,
    fieldCanvas: null,
    fieldCtx: null,
    fieldImg: null
  },
  black_hole_lensing: {
    rs: 1.0,
    ys: 0.35,
    glow: 0.80,
    tiltDeg: 22,
    phase: 0.0,
    cacheKey: '',
    cache: null,
    stars: null
  },
  coupled_oscillators: {
    k: 4.0,
    kc: 0.6,
    gamma: 0.00,
    alpha: 0.0,
    m: 1.0,
    simTime: 0.0,
    x1: 1.0,
    v1: 0.0,
    x2: 0.0,
    v2: 0.0,
    history: []
  },
  maxwell_em_wave: {
    n2: 2.0,
    lambdaCells: 34,
    slabWidth: 64,
    sourceMode: 'cw',
    gridN: 360,
    courant: 0.5,
    srcIdx: 48,
    stepCount: 0,
    ez: new Float64Array(360),
    hy: new Float64Array(360),
    ezPrevL1: 0.0,
    ezPrevL0: 0.0,
    ezPrevRN2: 0.0,
    ezPrevRN1: 0.0,
    reflEnergy: 0.0,
    transEnergy: 0.0
  },
  quantum_harmonic_oscillator: {
    mode: 'coherent',
    n: 2,
    alphaAbs: 1.6,
    omega: 1.2,
    simTime: 0.65
  },
  navier_stokes_vortex: {
    preset: 'dipole',
    gamma1: 5.0,
    gamma2: -5.0,
    nu: 0.035,
    d0: 2.0,
    rc0: 0.42,
    simTime: 0.0,
    tMax: 28.0,
    x1: -1.0,
    y1: 0.0,
    x2: 1.0,
    y2: 0.0,
    trail1: [],
    trail2: [],
    history: [],
    fieldCanvas: null,
    fieldCtx: null,
    fieldImg: null
  },
  schrodinger_tunneling: {
    v0: 10.0,
    width: 0.9,
    k0: 4.3,
    sigma0: 1.3,
    x0: -7.5,
    gridN: 512,
    xMin: -20.0,
    xMax: 20.0,
    dt: 0.015,
    simTime: 0.0,
    stepCount: 0,
    psiRe: new Float64Array(512),
    psiIm: new Float64Array(512),
    pot: new Float64Array(512),
    kArr: new Float64Array(512),
    kinCos: new Float64Array(512),
    kinSin: new Float64Array(512),
    vCos: new Float64Array(512),
    vSin: new Float64Array(512),
    bitRev: null,
    history: [],
    normInit: 1.0,
    maxNormErr: 0.0,
    tExactWp: 0.0,
    tWkbE0: 0.0,
    tExactE0: 0.0
  },
  kepler_three_body: {
    preset: 'figure8',
    deltaM: 0.0,
    speedScale: 1.0,
    trailLen: 280,
    simTime: 0.0,
    eps: 0.0,
    bodies: [],
    trails: [[], [], []],
    e0: 0.0,
    l0: 0.0,
    maxRelDE: 0.0,
    maxDL: 0.0,
    history: [],
    trailAccum: 0.0,
    histAccum: 0.0
  },
  ising_2d_phase_transition: {
    gridL: 48,
    tempRatio: 0.96,
    extField: 0.0,
    sweepsPerFrame: 4,
    phasePreset: 'critical',
    spins: new Int8Array(48 * 48),
    boltzPos: new Float64Array(9),
    boltzNeg: new Float64Array(9),
    sweeps: 0,
    mLive: 0.0,
    ePerSpin: 0.0,
    chiLive: 0.0,
    mAbsMean: 0.0,
    mHistory: [],
    chiHistory: [],
    samplesT: [],
    fieldCanvas: null,
    fieldCtx: null,
    fieldImg: null
  },
  foucault_pendulum_coriolis: {
    latDeg: 48.86,
    speedScale: 1.0,
    trailLen: 1100,
    x: 0.92,
    y: 0.0,
    vx: 0.0,
    vy: 0.0,
    simTime: 0.0,
    trail: [],
    trailAccum: 0.0,
    presetIdx: 0
  },
  navier_stokes_karman_vortex: {
    nx: 128,
    ny: 56,
    cx: 30,
    cy: 28,
    r: 6,
    u0: 0.085,
    reynolds: 140,
    stepsPerFrame: 6,
    stepCount: 0,
    f: null,
    fNew: null,
    ux: null,
    uy: null,
    rho: null,
    vort: null,
    solid: null,
    probeHistory: [],
    lastCrossStep: -1,
    measuredFreq: 0.0,
    measuredSt: 0.0,
    fieldCanvas: null,
    fieldCtx: null,
    fieldImg: null
  }
};

const canvas = document.getElementById('lab-canvas');
const ctx = canvas.getContext('2d');

// ---------------------------------------------------------------------------
// Canvas Drawing Helpers
// ---------------------------------------------------------------------------
function drawRoundRectPath(c, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rad, y);
  c.lineTo(x + w - rad, y);
  c.arcTo(x + w, y, x + w, y + rad, rad);
  c.lineTo(x + w, y + h - rad);
  c.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  c.lineTo(x + rad, y + h);
  c.arcTo(x, y + h, x, y + h - rad, rad);
  c.lineTo(x, y + rad);
  c.arcTo(x, y, x + rad, y, rad);
  c.closePath();
}

function drawGlowPath(c, points, color, lineWidth, isDark, dashed = false) {
  if (!points || points.length < 2) return;
  c.save();
  if (dashed) c.setLineDash([10, 7]);
  c.lineJoin = 'round';
  c.lineCap = 'round';

  const trace = () => {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
      c.lineTo(points[i][0], points[i][1]);
    }
  };

  if (isDark && !dashed) {
    c.save();
    c.strokeStyle = color;
    c.globalAlpha = 0.22;
    c.lineWidth = lineWidth * 3.4;
    c.shadowColor = color;
    c.shadowBlur = 18;
    trace();
    c.stroke();
    c.restore();
  }

  c.strokeStyle = color;
  c.lineWidth = lineWidth;
  trace();
  c.stroke();
  c.restore();
}

function drawGlowDot(c, x, y, r, color, isDark) {
  c.save();
  if (isDark) {
    c.shadowColor = color;
    c.shadowBlur = 18;
    c.fillStyle = color;
    c.globalAlpha = 0.35;
    c.beginPath();
    c.arc(x, y, r * 2.1, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  }
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = isDark ? '#ffffff' : '#ffffff';
  c.lineWidth = 2;
  c.stroke();
  c.restore();
}

function drawStudioChrome(c, theme, tag, rightBadge, footerEq) {
  const W = 1920;
  const H = 1080;

  // Background gradient
  const grad = c.createRadialGradient(W * 0.45, H * 0.45, 80, W * 0.5, H * 0.5, 1180);
  grad.addColorStop(0, theme.bgGlow);
  grad.addColorStop(1, theme.bg);
  c.fillStyle = grad;
  c.fillRect(0, 0, W, H);

  // Subtle background grid
  c.save();
  c.strokeStyle = theme.grid;
  c.lineWidth = 1;
  for (let x = 0; x <= W; x += 64) {
    c.beginPath();
    c.moveTo(x, 76);
    c.lineTo(x, H - 52);
    c.stroke();
  }
  for (let y = 76; y <= H - 52; y += 64) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }
  c.restore();

  // Top HUD Bar
  c.fillStyle = theme.hud;
  c.fillRect(0, 0, W, 76);
  c.strokeStyle = theme.border;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, 76);
  c.lineTo(W, 76);
  c.stroke();

  // Brand dot + title
  drawGlowDot(c, 58, 38, 7, theme.cyan, theme.isDark);
  c.fillStyle = theme.text;
  c.font = '700 26px Inter, -apple-system, sans-serif';
  c.textBaseline = 'middle';
  c.fillText('Yibai Studio', 80, 39);

  // Tag pill
  c.font = '600 16px "JetBrains Mono", monospace';
  const tagW = c.measureText(tag).width + 32;
  drawRoundRectPath(c, 260, 20, tagW, 36, 18);
  c.fillStyle = theme.isDark ? 'rgba(56, 189, 248, 0.1)' : 'rgba(15, 76, 129, 0.09)';
  c.fill();
  c.strokeStyle = theme.isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(15, 76, 129, 0.35)';
  c.lineWidth = 1.2;
  c.stroke();
  c.fillStyle = theme.cyanSoft;
  c.fillText(tag, 276, 39);

  // Right Invariant Pill + Theme indicator
  const themeTag = theme.isDark ? 'DARK CINEMA' : 'LECTURE PAPER';
  const badgeText = `${rightBadge}  ·  ${themeTag}`;
  const badgeW = c.measureText(badgeText).width + 44;
  const bx = W - 44 - badgeW;
  drawRoundRectPath(c, bx, 20, badgeW, 36, 18);
  c.fillStyle = theme.isDark ? 'rgba(52, 211, 153, 0.12)' : 'rgba(11, 99, 67, 0.1)';
  c.fill();
  c.strokeStyle = theme.emerald;
  c.lineWidth = 1.2;
  c.stroke();
  drawGlowDot(c, bx + 18, 38, 5, theme.emerald, theme.isDark);
  c.fillStyle = theme.emerald;
  c.fillText(badgeText, bx + 32, 39);

  // Bottom Footer Bar
  c.fillStyle = theme.hud;
  c.fillRect(0, H - 52, W, 52);
  c.strokeStyle = theme.border;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, H - 52);
  c.lineTo(W, H - 52);
  c.stroke();

  c.font = '500 18px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.fillText(footerEq, 44, H - 25);

  const brandRight = 'Yibai Studio × ActionBridge Labs · Interactive 1080p Preview';
  const rw = c.measureText(brandRight).width;
  c.fillText(brandRight, W - 44 - rw, H - 25);
}

function drawCardPanel(c, theme, x, y, w, h, title, rightLabel, accentColor) {
  c.save();
  drawRoundRectPath(c, x, y, w, h, 16);
  c.fillStyle = theme.card;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 2;
  c.stroke();

  // Top accent hairline
  c.fillStyle = accentColor || theme.cyan;
  c.fillRect(x + 20, y, w - 40, 3);

  const isNarrow = w < 660;
  let rightWidth = 0;
  if (rightLabel) {
    c.font = `600 ${isNarrow ? 15 : 17}px "JetBrains Mono", monospace`;
    rightWidth = c.measureText(rightLabel).width;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = theme.muted;
    c.fillText(rightLabel, x + w - 26 - rightWidth, y + 36);
  }

  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.font = `700 ${isNarrow ? 21 : 24}px Inter, -apple-system, sans-serif`;
  c.fillStyle = theme.text;
  const maxTitleWidth = rightLabel ? Math.max(120, w - 52 - rightWidth - 20) : Math.max(120, w - 52);
  c.fillText(title, x + 26, y + 36, maxTitleWidth);

  c.strokeStyle = theme.border;
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(x + 20, y + 66);
  c.lineTo(x + w - 20, y + 66);
  c.stroke();
  c.restore();
}

function drawAxesBox(c, theme, rect, xMin, xMax, yMin, yMax, xTicks, yTicks, xLabel, yLabel) {
  const { x, y, w, h } = rect;
  c.save();
  c.fillStyle = theme.cardWell;
  c.fillRect(x, y, w, h);

  const toPxX = (xv) => x + ((xv - xMin) / (xMax - xMin)) * w;
  const toPxY = (yv) => y + h - ((yv - yMin) / (yMax - yMin)) * h;

  // Grid lines
  c.strokeStyle = theme.isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.16)';
  c.lineWidth = 1;
  for (const xt of xTicks) {
    const px = toPxX(xt);
    c.beginPath();
    c.moveTo(px, y);
    c.lineTo(px, y + h);
    c.stroke();
  }
  for (const yt of yTicks) {
    const py = toPxY(yt);
    c.beginPath();
    c.moveTo(x, py);
    c.lineTo(x + w, py);
    c.stroke();
  }

  // Zero axis highlight if inside
  c.strokeStyle = theme.isDark ? 'rgba(148,163,184,0.3)' : 'rgba(71,85,105,0.35)';
  if (xMin < 0 && xMax > 0) {
    const px0 = toPxX(0);
    c.beginPath();
    c.moveTo(px0, y);
    c.lineTo(px0, y + h);
    c.stroke();
  }
  if (yMin < 0 && yMax > 0) {
    const py0 = toPxY(0);
    c.beginPath();
    c.moveTo(x, py0);
    c.lineTo(x + w, py0);
    c.stroke();
  }

  c.strokeStyle = theme.axis;
  c.lineWidth = 1.5;
  c.strokeRect(x, y, w, h);

  // Tick labels
  c.font = '500 15px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.textBaseline = 'top';
  for (const xt of xTicks) {
    const px = toPxX(xt);
    const lbl = typeof xt === 'number' ? (Number.isInteger(xt) ? String(xt) : xt.toFixed(1)) : String(xt);
    c.fillText(lbl, px, y + h + 8);
  }

  c.textAlign = 'right';
  c.textBaseline = 'middle';
  for (const yt of yTicks) {
    const py = toPxY(yt);
    const lbl = typeof yt === 'number' ? (Number.isInteger(yt) ? String(yt) : yt.toFixed(1)) : String(yt);
    c.fillText(lbl, x - 10, py);
  }

  if (xLabel) {
    c.textAlign = 'center';
    c.textBaseline = 'top';
    c.font = '600 17px Inter, sans-serif';
    c.fillStyle = theme.text;
    c.fillText(xLabel, x + w / 2, y + h + 32);
  }
  if (yLabel) {
    c.save();
    c.translate(x - 52, y + h / 2);
    c.rotate(-Math.PI / 2);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '600 17px Inter, sans-serif';
    c.fillStyle = theme.text;
    c.fillText(yLabel, 0, 0);
    c.restore();
  }

  c.restore();
  return { toPxX, toPxY };
}

// ---------------------------------------------------------------------------
// MODEL 1: Photonic Time-Reflection Boundary
// ---------------------------------------------------------------------------
function computePhotonicQuantities() {
  const { n2Ratio, k0, simTime, tJump } = state.photonic;
  const n1 = 1.0;
  const n2 = n2Ratio;
  const c0 = 1.6;
  const v1 = c0 / n1;
  const v2 = c0 / n2;
  const w1 = v1 * k0;
  const w2 = v2 * k0;
  const Tt = (n1 * (n1 + n2)) / (2 * n2 * n2);
  const Rt = (n1 * (n1 - n2)) / (2 * n2 * n2);
  const freqRatio = n1 / n2;
  const residualD = Math.abs(n2 * n2 * (Tt + Rt) - n1 * n1);
  const residualB = Math.abs(n2 * (Tt - Rt) - n1);
  return { n1, n2, c0, v1, v2, k0, w1, w2, Tt, Rt, freqRatio, simTime, tJump, residual: residualD + residualB };
}

function renderPhotonic(c, theme) {
  const q = computePhotonicQuantities();
  const { n1, n2, v1, v2, k0, w1, w2, Tt, Rt, simTime, tJump } = q;

  drawStudioChrome(
    c,
    theme,
    MODEL_META.photonic.tag,
    'SymPy D & B Residual ||R|| = 0',
    `Photonic Time-Reflection · n₁=${n1.toFixed(1)} → n₂=${n2.toFixed(2)} · k₂ = k₁ = ${k0.toFixed(1)} · ω± = ±(${freqRatioStr(n1, n2)})ω₁`
  );

  // Left Main Card: Electric Field E(x, t)
  drawCardPanel(
    c,
    theme,
    48,
    102,
    980,
    904,
    'Electric Field Wavepacket E(x, t)',
    `t = ${simTime.toFixed(2)} | Jump @ t₀ = ${tJump.toFixed(1)}`,
    theme.cyan
  );

  const yAmpLim = Math.max(1.3, Math.abs(Tt) + 0.35, Math.abs(Rt) + 0.35);
  const yStep = yAmpLim > 1.7 ? 1.0 : 0.5;
  const yTicks = [];
  for (let yt = -Math.floor(yAmpLim / yStep) * yStep; yt <= yAmpLim + 1e-6; yt += yStep) {
    yTicks.push(Number(yt.toFixed(1)));
  }

  const waveRect = { x: 142, y: 194, w: 850, h: 676 };
  const waveMap = drawAxesBox(
    c,
    theme,
    waveRect,
    -9,
    9,
    -yAmpLim,
    yAmpLim,
    [-8, -4, 0, 4, 8],
    yTicks,
    'Spatial Position x (a.u.)',
    'Electric Field E(x, t) (a.u.)'
  );

  const x0 = -6.4;
  const xSw = x0 + v1 * tJump;
  const sigma = 1.15;
  const kCarrier = k0 * 1.18;
  const dtAfter = Math.max(0, simTime - tJump);
  const flash = Math.exp(-Math.pow((simTime - tJump) / 0.28, 2));

  // Clip wave plot
  c.save();
  c.beginPath();
  c.rect(waveRect.x, waveRect.y, waveRect.w, waveRect.h);
  c.clip();

  // Temporal boundary flash curtain
  if (flash > 0.02) {
    const fGrad = c.createLinearGradient(waveRect.x, waveRect.y, waveRect.x + waveRect.w, waveRect.y);
    const alpha = Math.min(0.32, flash * 0.32);
    fGrad.addColorStop(0, `rgba(56, 189, 248, ${alpha * 0.3})`);
    fGrad.addColorStop(0.5, `rgba(56, 189, 248, ${alpha})`);
    fGrad.addColorStop(1, `rgba(56, 189, 248, ${alpha * 0.3})`);
    c.fillStyle = fGrad;
    c.fillRect(waveRect.x, waveRect.y, waveRect.w, waveRect.h);
  }

  // Reference xSw marker
  const pxSw = waveMap.toPxX(xSw);
  c.strokeStyle = theme.isDark ? 'rgba(125,211,252,0.28)' : 'rgba(15,76,129,0.25)';
  c.setLineDash([6, 6]);
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(pxSw, waveRect.y);
  c.lineTo(pxSw, waveRect.y + waveRect.h);
  c.stroke();
  c.setLineDash([]);

  const N = 340;
  if (simTime < tJump) {
    const xc = x0 + v1 * simTime;
    const pts = [];
    for (let i = 0; i <= N; i += 1) {
      const xv = -9 + (18 * i) / N;
      const env = Math.exp(-((xv - xc) ** 2) / (2 * sigma * sigma));
      const val = env * Math.cos(kCarrier * xv - w1 * simTime);
      pts.push([waveMap.toPxX(xv), waveMap.toPxY(val)]);
    }
    drawGlowPath(c, pts, theme.cyanSoft, 3.6, theme.isDark);
  } else {
    const xFwd = xSw + v2 * dtAfter;
    const xEcho = xSw - v2 * dtAfter;
    const phiSw = kCarrier * xSw - w1 * tJump;
    const fwdPts = [];
    const echoPts = [];
    for (let i = 0; i <= N; i += 1) {
      const xv = -9 + (18 * i) / N;
      const envF = Math.exp(-((xv - xFwd) ** 2) / (2 * sigma * sigma));
      const envE = Math.exp(-((xv - xEcho) ** 2) / (2 * sigma * sigma));
      const valF = Tt * envF * Math.cos(kCarrier * (xv - xSw) - w2 * dtAfter + phiSw);
      const valE = Rt * envE * Math.cos(kCarrier * (xv - xSw) + w2 * dtAfter + phiSw);
      fwdPts.push([waveMap.toPxX(xv), waveMap.toPxY(valF)]);
      echoPts.push([waveMap.toPxX(xv), waveMap.toPxY(valE)]);
    }
    drawGlowPath(c, fwdPts, theme.cyan, 3.6, theme.isDark);
    drawGlowPath(c, echoPts, theme.amber, 3.6, theme.isDark);
  }
  c.restore();

  // Status pill inside wave plot
  const statusText = simTime < tJump
    ? `Incident Pulse (n₁ = ${n1.toFixed(1)}, v₁ = ${v1.toFixed(2)})`
    : `Temporal Split! Forward Tₜ=${Tt.toFixed(3)} · Echo Rₜ=${Rt.toFixed(3)}`;
  c.font = '600 17px Inter, sans-serif';
  const stW = c.measureText(statusText).width + 36;
  drawRoundRectPath(c, waveRect.x + 20, waveRect.y + 18, stW, 38, 8);
  c.fillStyle = theme.isDark ? 'rgba(8, 14, 31, 0.88)' : 'rgba(255, 255, 255, 0.92)';
  c.fill();
  c.strokeStyle = simTime < tJump ? theme.cyanSoft : theme.amber;
  c.lineWidth = 1.5;
  c.stroke();
  c.fillStyle = theme.text;
  c.textBaseline = 'middle';
  c.fillText(statusText, waveRect.x + 38, waveRect.y + 37);

  // Legend below wave plot
  c.font = '600 16px Inter, sans-serif';
  const legendItems = [
    { color: theme.cyanSoft, label: `Incident E₁ (n₁=${n1.toFixed(1)})` },
    { color: theme.cyan, label: `Forward Refracted (+v₂=${v2.toFixed(2)})` },
    { color: theme.amber, label: `Time-Reversed Echo (-v₂)` }
  ];
  let lx = 152;
  for (const item of legendItems) {
    c.fillStyle = item.color;
    c.fillRect(lx, 954, 24, 5);
    c.fillStyle = theme.muted;
    c.fillText(item.label, lx + 34, 957);
    lx += c.measureText(item.label).width + 66;
  }

  // Top-Right Card: Spatiotemporal Worldline Cone (x, t)
  drawCardPanel(
    c,
    theme,
    1056,
    102,
    816,
    438,
    'Spatiotemporal Worldline Cone',
    '(x, t) Causal Trajectory',
    theme.amber
  );

  const coneRect = { x: 1144, y: 186, w: 694, h: 294 };
  const coneMap = drawAxesBox(
    c,
    theme,
    coneRect,
    -9,
    9,
    0,
    9.2,
    [-8, -4, 0, 4, 8],
    [0, 2, 4, 6, 8],
    'Position x (a.u.)',
    'Time t'
  );

  c.save();
  c.beginPath();
  c.rect(coneRect.x, coneRect.y, coneRect.w, coneRect.h);
  c.clip();

  // Horizontal temporal jump line at t = tJump
  const pyJump = coneMap.toPxY(tJump);
  c.strokeStyle = theme.isDark ? 'rgba(248, 250, 252, 0.75)' : 'rgba(15, 23, 42, 0.7)';
  c.setLineDash([8, 6]);
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(coneRect.x, pyJump);
  c.lineTo(coneRect.x + coneRect.w, pyJump);
  c.stroke();
  c.setLineDash([]);

  // Past worldline
  drawGlowPath(
    c,
    [
      [coneMap.toPxX(x0), coneMap.toPxY(0)],
      [coneMap.toPxX(xSw), coneMap.toPxY(tJump)]
    ],
    theme.cyanSoft,
    3.5,
    theme.isDark
  );

  // Future cones
  const xEndFwd = xSw + v2 * (9.2 - tJump);
  const xEndEcho = xSw - v2 * (9.2 - tJump);
  drawGlowPath(
    c,
    [
      [coneMap.toPxX(xSw), coneMap.toPxY(tJump)],
      [coneMap.toPxX(xEndFwd), coneMap.toPxY(9.2)]
    ],
    theme.cyan,
    3.2,
    theme.isDark
  );
  drawGlowPath(
    c,
    [
      [coneMap.toPxX(xSw), coneMap.toPxY(tJump)],
      [coneMap.toPxX(xEndEcho), coneMap.toPxY(9.2)]
    ],
    theme.amber,
    3.2,
    theme.isDark
  );

  // Moving dots
  if (simTime < tJump) {
    drawGlowDot(c, coneMap.toPxX(x0 + v1 * simTime), coneMap.toPxY(simTime), 7, theme.cyanSoft, theme.isDark);
  } else {
    drawGlowDot(c, coneMap.toPxX(xSw + v2 * dtAfter), coneMap.toPxY(simTime), 7, theme.cyan, theme.isDark);
    drawGlowDot(c, coneMap.toPxX(xSw - v2 * dtAfter), coneMap.toPxY(simTime), 7, theme.amber, theme.isDark);
  }
  c.restore();

  c.font = '600 15px "JetBrains Mono", monospace';
  c.fillStyle = theme.text;
  c.fillText(`t = t₀ (${tJump.toFixed(1)})`, coneRect.x + 14, pyJump - 16);

  // Bottom-Right Card: Dispersion Jump w(k) & Temporal Boundary Laws
  drawCardPanel(
    c,
    theme,
    1056,
    562,
    816,
    444,
    'Dispersion Jump ω(k)',
    'k-Conserving Frequency Split',
    theme.emerald
  );

  const dispRect = { x: 1144, y: 648, w: 416, h: 294 };
  const dispMap = drawAxesBox(
    c,
    theme,
    dispRect,
    -8.5,
    8.5,
    -9.0,
    13.0,
    [-6, -3, 0, 3, 6],
    [-6, 0, 6, 12],
    'Wavevector k',
    'Freq ω'
  );

  c.save();
  c.beginPath();
  c.rect(dispRect.x, dispRect.y, dispRect.w, dispRect.h);
  c.clip();

  // Light cones before (dashed) & after (solid)
  drawGlowPath(
    c,
    [
      [dispMap.toPxX(-8.5), dispMap.toPxY(v1 * 8.5)],
      [dispMap.toPxX(0), dispMap.toPxY(0)],
      [dispMap.toPxX(8.5), dispMap.toPxY(v1 * 8.5)]
    ],
    theme.cyanSoft,
    2,
    false,
    true
  );
  drawGlowPath(
    c,
    [
      [dispMap.toPxX(-8.5), dispMap.toPxY(v2 * 8.5)],
      [dispMap.toPxX(0), dispMap.toPxY(0)],
      [dispMap.toPxX(8.5), dispMap.toPxY(v2 * 8.5)]
    ],
    theme.cyan,
    3,
    theme.isDark
  );
  drawGlowPath(
    c,
    [
      [dispMap.toPxX(-8.5), dispMap.toPxY(-v2 * 8.5)],
      [dispMap.toPxX(0), dispMap.toPxY(0)],
      [dispMap.toPxX(8.5), dispMap.toPxY(-v2 * 8.5)]
    ],
    theme.amber,
    3,
    theme.isDark
  );

  // Vertical conserved k = k0 line
  const pxK0 = dispMap.toPxX(k0);
  c.strokeStyle = theme.muted;
  c.setLineDash([5, 5]);
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(pxK0, dispMap.toPxY(w1));
  c.lineTo(pxK0, dispMap.toPxY(-w2));
  c.stroke();
  c.setLineDash([]);

  drawGlowDot(c, pxK0, dispMap.toPxY(w1), 6, theme.cyanSoft, theme.isDark);
  if (simTime >= tJump) {
    drawGlowDot(c, pxK0, dispMap.toPxY(w2), 7, theme.cyan, theme.isDark);
    drawGlowDot(c, pxK0, dispMap.toPxY(-w2), 7, theme.amber, theme.isDark);
  }
  c.restore();

  // Right Law Summary Box
  const lxBox = 1584;
  const lyBox = 648;
  drawRoundRectPath(c, lxBox, lyBox, 260, 326, 12);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.5;
  c.stroke();

  c.textBaseline = 'top';
  c.font = '700 15px "JetBrains Mono", monospace';
  c.fillStyle = theme.emerald;
  c.fillText('TEMPORAL LAWS', lxBox + 18, lyBox + 20);

  c.font = '600 18px "JetBrains Mono", monospace';
  c.fillStyle = theme.text;
  c.fillText(`k₂ = k₁ = ${k0.toFixed(1)}`, lxBox + 18, lyBox + 56);

  c.font = '500 15px Inter, sans-serif';
  c.fillStyle = theme.muted;
  c.fillText('Momentum conserved', lxBox + 18, lyBox + 84);

  c.font = '600 17px "JetBrains Mono", monospace';
  c.fillStyle = theme.cyanSoft;
  c.fillText(`ω₁ = ${w1.toFixed(2)}`, lxBox + 18, lyBox + 122);
  c.fillStyle = theme.amberSoft;
  c.fillText(`ω± = ±${w2.toFixed(2)}`, lxBox + 18, lyBox + 150);

  c.fillStyle = theme.text;
  c.fillText(`Tₜ = ${Tt >= 0 ? '+' : ''}${Tt.toFixed(3)}`, lxBox + 18, lyBox + 194);
  c.fillStyle = theme.amber;
  c.fillText(`Rₜ = ${Rt >= 0 ? '+' : ''}${Rt.toFixed(3)}`, lxBox + 18, lyBox + 224);

  drawRoundRectPath(c, lxBox + 16, lyBox + 268, 228, 38, 8);
  c.fillStyle = theme.isDark ? 'rgba(52,211,153,0.14)' : 'rgba(11,99,67,0.12)';
  c.fill();
  c.strokeStyle = theme.emerald;
  c.stroke();
  c.font = '600 14px "JetBrains Mono", monospace';
  c.fillStyle = theme.emerald;
  c.fillText('D & B Continuity: 0.000', lxBox + 28, lyBox + 280);
}

function freqRatioStr(n1, n2) {
  return (n1 / n2).toFixed(2);
}

// ---------------------------------------------------------------------------
// MODEL 2: Joukowsky Airfoil Vortex Lift
// ---------------------------------------------------------------------------
const JOUK_U = 1.0;
const JOUK_R = 1.15;
const JOUK_X0 = -0.12;
const JOUK_Y0 = 0.08;
const JOUK_A = JOUK_X0 + Math.sqrt(JOUK_R * JOUK_R - JOUK_Y0 * JOUK_Y0);
const JOUK_BETA = Math.atan2(-JOUK_Y0, JOUK_A - JOUK_X0);

function joukMapZ(zr, zi) {
  const r2 = zr * zr + zi * zi;
  const a2 = JOUK_A * JOUK_A;
  return [zr + (a2 * zr) / r2, zi - (a2 * zi) / r2];
}

function joukInverseZeta(zx, zy) {
  // Solve zeta^2 - z*zeta + a^2 = 0 -> (z +/- sqrt(z^2 - 4a^2))/2
  const a2x4 = 4 * JOUK_A * JOUK_A;
  const u = zx * zx - zy * zy - a2x4;
  const v = 2 * zx * zy;
  const r = Math.hypot(u, v);
  const sr = Math.sqrt(Math.max(0, (r + u) * 0.5));
  const si = (v >= 0 ? 1 : -1) * Math.sqrt(Math.max(0, (r - u) * 0.5));

  const z1r = (zx + sr) * 0.5;
  const z1i = (zy + si) * 0.5;
  const z2r = (zx - sr) * 0.5;
  const z2i = (zy - si) * 0.5;

  const d1 = (z1r - JOUK_X0) ** 2 + (z1i - JOUK_Y0) ** 2;
  const d2 = (z2r - JOUK_X0) ** 2 + (z2i - JOUK_Y0) ** 2;
  return d1 >= d2 ? [z1r, z1i, Math.sqrt(d1)] : [z2r, z2i, Math.sqrt(d2)];
}

function joukVelocity(zx, zy, alphaRad, gamma) {
  const [zr, zi, dist] = joukInverseZeta(zx, zy);
  if (dist <= JOUK_R * 1.008) {
    return { vx: 0, vy: 0, speed: 0, inside: true };
  }
  // dz/dzeta = 1 - a^2 / zeta^2
  const zr2 = zr * zr - zi * zi;
  const zi2 = 2 * zr * zi;
  const mag4 = zr2 * zr2 + zi2 * zi2;
  const a2 = JOUK_A * JOUK_A;
  const dzr = 1 - (a2 * zr2) / mag4;
  const dzi = (a2 * zi2) / mag4;
  const dzMag2 = dzr * dzr + dzi * dzi;
  if (dzMag2 < 1e-6) return { vx: 0, vy: 0, speed: 0, inside: false };

  // zeta - zeta0
  const dr = zr - JOUK_X0;
  const di = zi - JOUK_Y0;
  const dr2 = dr * dr - di * di;
  const di2 = 2 * dr * di;
  const dm2 = dr * dr + di * di;
  const dm4 = dm2 * dm2;

  const ca = Math.cos(alphaRad);
  const sa = Math.sin(alphaRad);
  const R2 = JOUK_R * JOUK_R;

  // W'(zeta) = U*e^{-i a} - U*R^2*e^{i a}/(zeta-zeta0)^2 + i*Gamma/(2pi*(zeta-zeta0))
  // Term 1: U*(ca - i sa)
  let wr = JOUK_U * ca;
  let wi = -JOUK_U * sa;

  // Term 2: -U*R^2*(ca + i sa)*(dr2 - i di2)/dm4
  const num2r = ca * dr2 + sa * di2;
  const num2i = sa * dr2 - ca * di2;
  wr -= (JOUK_U * R2 * num2r) / dm4;
  wi -= (JOUK_U * R2 * num2i) / dm4;

  // Term 3: i*Gamma/(2pi)*(dr - i di)/dm2 = Gamma/(2pi*dm2) * (di + i dr)
  const gFactor = gamma / (2 * Math.PI * dm2);
  wr += gFactor * di;
  wi += gFactor * dr;

  // dW/dz = W'(zeta) / (dz/dzeta)
  const uComplexR = (wr * dzr + wi * dzi) / dzMag2;
  const uComplexI = (wi * dzr - wr * dzi) / dzMag2;
  const vx = uComplexR;
  const vy = -uComplexI;
  return { vx, vy, speed: Math.hypot(vx, vy), inside: false };
}

function initJoukParticles(count) {
  const arr = [];
  for (let i = 0; i < count; i += 1) {
    const x = -3.8 + Math.random() * 8.0;
    const y = -2.35 + ((i + 0.5) / count) * 4.7;
    arr.push({ x, y, trail: [[x, y]] });
  }
  state.joukowsky.particles = arr;
}

function stepJoukParticles(dt) {
  const { alphaDeg, gamma, particleCount, particles } = state.joukowsky;
  if (particles.length !== particleCount) {
    initJoukParticles(particleCount);
  }
  const alphaRad = (alphaDeg * Math.PI) / 180;
  for (let i = 0; i < state.joukowsky.particles.length; i += 1) {
    const p = state.joukowsky.particles[i];
    const k1 = joukVelocity(p.x, p.y, alphaRad, gamma);
    if (k1.inside || p.x > 4.35 || p.x < -4.0 || Math.abs(p.y) > 2.65) {
      p.x = -3.85;
      p.y = -2.35 + ((i + Math.random() * 0.6) / particleCount) * 4.7;
      p.trail = [[p.x, p.y]];
      continue;
    }
    const mx = p.x + 0.5 * dt * Math.min(2.8, k1.vx);
    const my = p.y + 0.5 * dt * Math.min(2.8, k1.vy);
    const k2 = joukVelocity(mx, my, alphaRad, gamma);
    if (k2.inside) {
      p.x = -3.85;
      p.y = -2.35 + ((i + 0.5) / particleCount) * 4.7;
      p.trail = [[p.x, p.y]];
      continue;
    }
    p.x += dt * Math.max(-2.6, Math.min(2.8, k2.vx));
    p.y += dt * Math.max(-2.6, Math.min(2.8, k2.vy));
    p.trail.push([p.x, p.y]);
    if (p.trail.length > 14) p.trail.shift();
  }
}

function ensureJoukSpeedBackground(theme) {
  const { alphaDeg, gamma } = state.joukowsky;
  const key = `${theme.name}|${alphaDeg.toFixed(2)}|${gamma.toFixed(2)}`;
  if (state.joukowsky.bgCanvas && state.joukowsky.bgCacheKey === key) {
    return state.joukowsky.bgCanvas;
  }
  const gw = 160;
  const gh = 110;
  const off = state.joukowsky.bgCanvas || document.createElement('canvas');
  off.width = gw;
  off.height = gh;
  const octx = off.getContext('2d');
  const img = octx.createImageData(gw, gh);
  const data = img.data;
  const alphaRad = (alphaDeg * Math.PI) / 180;

  for (let py = 0; py < gh; py += 1) {
    const wy = 2.5 - (py / (gh - 1)) * 5.0;
    for (let px = 0; px < gw; px += 1) {
      const wx = -3.8 + (px / (gw - 1)) * 8.0;
      const vel = joukVelocity(wx, wy, alphaRad, gamma);
      const idx = (py * gw + px) * 4;
      if (vel.inside) {
        data[idx] = theme.isDark ? 5 : 22;
        data[idx + 1] = theme.isDark ? 10 : 32;
        data[idx + 2] = theme.isDark ? 24 : 52;
        data[idx + 3] = 255;
      } else {
        const sNorm = Math.min(1, vel.speed / 2.1);
        if (theme.isDark) {
          data[idx] = Math.round(7 + 44 * sNorm * sNorm);
          data[idx + 1] = Math.round(20 + 135 * Math.pow(sNorm, 1.3));
          data[idx + 2] = Math.round(48 + 185 * sNorm);
        } else {
          data[idx] = Math.round(250 - 110 * Math.pow(sNorm, 1.2));
          data[idx + 1] = Math.round(247 - 70 * sNorm);
          data[idx + 2] = Math.round(240 - 15 * sNorm);
        }
        data[idx + 3] = 255;
      }
    }
  }
  octx.putImageData(img, 0, 0);
  state.joukowsky.bgCanvas = off;
  state.joukowsky.bgCacheKey = key;
  return off;
}

function computeJoukowskyQuantities() {
  const { alphaDeg, gamma } = state.joukowsky;
  const alphaRad = (alphaDeg * Math.PI) / 180;
  const gammaKutta = 4 * Math.PI * JOUK_U * JOUK_R * Math.sin(alphaRad - JOUK_BETA);
  const chord = 4 * JOUK_A;
  const cl = (2 * gamma) / (JOUK_U * chord);
  const clKutta = (2 * gammaKutta) / (JOUK_U * chord);
  const kuttaResidual = Math.abs(gamma - gammaKutta) / (2 * Math.PI * JOUK_R * JOUK_U);
  return { alphaDeg, alphaRad, gamma, gammaKutta, cl, clKutta, kuttaResidual, chord };
}

function renderJoukowsky(c, theme) {
  const q = computeJoukowskyQuantities();
  const kuttaMatched = q.kuttaResidual < 0.08;

  drawStudioChrome(
    c,
    theme,
    MODEL_META.joukowsky.tag,
    kuttaMatched ? 'Kutta TE Matched · |dW/dζ|_TE ≈ 0' : `Kutta Offset ΔΓ = ${(q.gamma - q.gammaKutta).toFixed(2)}`,
    `z = ζ + a²/ζ · α = ${q.alphaDeg.toFixed(1)}° · Γ = ${q.gamma.toFixed(2)} (Γ_Kutta = ${q.gammaKutta.toFixed(2)}) · C_L = ${q.cl.toFixed(2)}`
  );

  // Left Wide Flow Card
  drawCardPanel(
    c,
    theme,
    48,
    102,
    1260,
    904,
    'Aerodynamic Potential Flow & Vortex Streamlines',
    `C_L = ${q.cl.toFixed(2)} | Particles: ${state.joukowsky.particleCount}`,
    theme.cyan
  );

  const flowRect = { x: 122, y: 192, w: 1148, h: 716 };
  const bgImg = ensureJoukSpeedBackground(theme);

  const flowMap = drawAxesBox(
    c,
    theme,
    flowRect,
    -3.8,
    4.2,
    -2.5,
    2.5,
    [-3, -2, -1, 0, 1, 2, 3, 4],
    [-2, -1, 0, 1, 2],
    'x / a (Chord Coordinate)',
    'y / a (Transverse Coordinate)'
  );

  c.save();
  c.beginPath();
  c.rect(flowRect.x, flowRect.y, flowRect.w, flowRect.h);
  c.clip();

  // Draw speed heatmap
  c.imageSmoothingEnabled = true;
  c.drawImage(bgImg, flowRect.x, flowRect.y, flowRect.w, flowRect.h);

  // Subtle horizontal flow direction arrow
  c.strokeStyle = theme.text;
  c.fillStyle = theme.text;
  c.lineWidth = 2.5;
  const uAx = flowMap.toPxX(-3.35);
  const uAy = flowMap.toPxY(1.85);
  c.beginPath();
  c.moveTo(uAx, uAy);
  c.lineTo(uAx + 64, uAy);
  c.stroke();
  c.beginPath();
  c.moveTo(uAx + 64, uAy);
  c.lineTo(uAx + 52, uAy - 7);
  c.lineTo(uAx + 52, uAy + 7);
  c.closePath();
  c.fill();
  c.font = '700 18px "JetBrains Mono", monospace';
  c.fillText('U∞', uAx, uAy - 26);

  // Particle ribbons
  for (const p of state.joukowsky.particles) {
    if (p.trail.length < 2) continue;
    const tPts = p.trail.map(([px, py]) => [flowMap.toPxX(px), flowMap.toPxY(py)]);
    c.beginPath();
    c.moveTo(tPts[0][0], tPts[0][1]);
    for (let k = 1; k < tPts.length; k += 1) {
      c.lineTo(tPts[k][0], tPts[k][1]);
    }
    c.strokeStyle = theme.isDark ? 'rgba(125, 211, 252, 0.55)' : 'rgba(15, 76, 129, 0.55)';
    c.lineWidth = 2.2;
    c.stroke();

    const head = tPts[tPts.length - 1];
    c.fillStyle = theme.isDark ? '#f8fafc' : '#0f172a';
    c.beginPath();
    c.arc(head[0], head[1], 3.2, 0, Math.PI * 2);
    c.fill();
  }

  // Circulation ellipse ring around airfoil
  if (Math.abs(q.gamma) > 0.15) {
    const cx = flowMap.toPxX(0);
    const cy = flowMap.toPxY(0.12);
    c.save();
    c.strokeStyle = theme.amber;
    c.lineWidth = 2.5;
    c.setLineDash([10, 6]);
    c.beginPath();
    c.ellipse(cx, cy, 320, 128, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();

    c.font = '700 17px "JetBrains Mono", monospace';
    c.fillStyle = theme.amberSoft;
    c.fillText(`Γ = ${q.gamma.toFixed(2)}`, cx + 230, cy - 115);
  }

  // Draw Airfoil Shape
  const airfoilPts = [];
  for (let i = 0; i <= 180; i += 1) {
    const th = (i / 180) * Math.PI * 2;
    const zr = JOUK_X0 + JOUK_R * Math.cos(th);
    const zi = JOUK_Y0 + JOUK_R * Math.sin(th);
    const [zx, zy] = joukMapZ(zr, zi);
    airfoilPts.push([flowMap.toPxX(zx), flowMap.toPxY(zy)]);
  }
  c.save();
  c.beginPath();
  c.moveTo(airfoilPts[0][0], airfoilPts[0][1]);
  for (let i = 1; i < airfoilPts.length; i += 1) c.lineTo(airfoilPts[i][0], airfoilPts[i][1]);
  c.closePath();
  c.fillStyle = theme.isDark ? '#060c1c' : '#1e293b';
  c.fill();
  c.strokeStyle = theme.isDark ? '#e2e8f0' : '#0f172a';
  c.lineWidth = 3;
  c.stroke();
  c.restore();

  // Lift Arrow L = rho U Gamma
  const liftLen = Math.max(-160, Math.min(160, q.gamma * 24));
  if (Math.abs(liftLen) > 8) {
    const lx0 = flowMap.toPxX(-0.2);
    const ly0 = flowMap.toPxY(0.18);
    const ly1 = ly0 - liftLen;
    c.save();
    c.strokeStyle = theme.emerald;
    c.fillStyle = theme.emerald;
    c.lineWidth = 5;
    if (theme.isDark) {
      c.shadowColor = theme.emerald;
      c.shadowBlur = 14;
    }
    c.beginPath();
    c.moveTo(lx0, ly0);
    c.lineTo(lx0, ly1);
    c.stroke();
    const dir = liftLen > 0 ? -1 : 1;
    c.beginPath();
    c.moveTo(lx0, ly1);
    c.lineTo(lx0 - 11, ly1 - dir * 16);
    c.lineTo(lx0 + 11, ly1 - dir * 16);
    c.closePath();
    c.fill();
    c.font = '700 18px "JetBrains Mono", monospace';
    c.fillText('L = ρ∞ U∞ Γ', lx0 + 18, ly1 + (liftLen > 0 ? 12 : -18));
    c.restore();
  }

  // Trailing edge Kutta point
  const [teX, teY] = joukMapZ(JOUK_A, 0);
  drawGlowDot(c, flowMap.toPxX(teX), flowMap.toPxY(teY), 7, kuttaMatched ? theme.emerald : theme.amber, theme.isDark);
  c.restore();

  // Right Telemetry & Kutta C_L(alpha) Card
  drawCardPanel(
    c,
    theme,
    1332,
    102,
    540,
    904,
    'Kutta Telemetry',
    'Conformal Lift',
    theme.emerald
  );

  // Kutta CL vs Alpha mini-chart
  const clRect = { x: 1412, y: 204, w: 416, h: 310 };
  const clMap = drawAxesBox(
    c,
    theme,
    clRect,
    -12,
    24,
    -1.6,
    3.2,
    [-10, 0, 10, 20],
    [-1, 0, 1, 2, 3],
    'Angle of Attack α (deg)',
    'Lift Coeff C_L'
  );

  c.save();
  c.beginPath();
  c.rect(clRect.x, clRect.y, clRect.w, clRect.h);
  c.clip();

  const kLinePts = [];
  for (let a = -12; a <= 24; a += 1) {
    const ar = (a * Math.PI) / 180;
    const gk = 4 * Math.PI * JOUK_U * JOUK_R * Math.sin(ar - JOUK_BETA);
    const clk = (2 * gk) / (JOUK_U * q.chord);
    kLinePts.push([clMap.toPxX(a), clMap.toPxY(clk)]);
  }
  drawGlowPath(c, kLinePts, theme.cyan, 3, theme.isDark);
  drawGlowDot(c, clMap.toPxX(q.alphaDeg), clMap.toPxY(q.cl), 8, kuttaMatched ? theme.emerald : theme.amber, theme.isDark);
  c.restore();

  // Metrics box
  const mBoxY = 584;
  drawRoundRectPath(c, 1368, mBoxY, 468, 384, 12);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.5;
  c.stroke();

  const rows = [
    ['Angle of Attack α', `${q.alphaDeg.toFixed(1)}°`, theme.text],
    ['Applied Circulation Γ', `${q.gamma.toFixed(2)}`, theme.amberSoft],
    ['Kutta Circulation Γ_K', `${q.gammaKutta.toFixed(2)}`, theme.cyanSoft],
    ['Lift Coefficient C_L', `${q.cl.toFixed(3)}`, theme.emerald],
    ['Kutta Ideal C_L(α)', `${q.clKutta.toFixed(3)}`, theme.muted],
    ['TE Singularity Check', kuttaMatched ? 'SMOOTH (Residual ≈ 0)' : `Offset (${q.kuttaResidual.toFixed(2)})`, kuttaMatched ? theme.emerald : theme.amber]
  ];

  c.textBaseline = 'middle';
  rows.forEach(([lbl, val, col], idx) => {
    const ry = mBoxY + 42 + idx * 54;
    c.font = '500 17px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.fillText(lbl, 1392, ry);

    c.font = '700 18px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.textAlign = 'right';
    c.fillText(val, 1812, ry);
  });
  c.textAlign = 'left';
}

// ---------------------------------------------------------------------------
// MODEL 3: Calculus Shifted Extrema & Conic Chord
// ---------------------------------------------------------------------------
function shiftedExtremaF(x, x0) {
  const u = x - x0;
  if (u <= -0.995) return null;
  return u - Math.log(1 + u);
}

function solveRightBranchU(targetH) {
  if (targetH <= 0) return 0;
  let u = Math.max(0.1, targetH + 0.5);
  for (let it = 0; it < 16; it += 1) {
    const fVal = u - Math.log(1 + u) - targetH;
    const fp = u / (1 + u);
    if (Math.abs(fp) < 1e-8) break;
    u -= fVal / fp;
    if (u <= 0) u = 0.01;
  }
  return u;
}

function computeCalculusQuantities() {
  const { x0, ecc, tangentT } = state.calculus;
  const u1 = -0.18 - 0.58 * ((Math.sin(tangentT * 1.1) + 1) * 0.5);
  const x1 = x0 + u1;
  const h = shiftedExtremaF(x1, x0);
  const u2 = solveRightBranchU(h);
  const x2 = x0 + u2;
  const xRefl = 2 * x0 - x1;

  // Tangent point sweep
  const uTan = -0.55 + (tangentT / 2.8) * 1.95;
  const xTan = x0 + uTan;
  const yTan = shiftedExtremaF(xTan, x0);
  const slopeTan = uTan / (1 + uTan);

  // Conic r(theta) = e*p / (1 + e cos theta)
  const p = 1.65;
  const thMaxSafe = ecc >= 1 ? Math.acos(-1 / ecc) - 0.24 : Math.PI;
  const thetaA = Math.min(thMaxSafe, 0.25 + (tangentT / 2.8) * (ecc >= 1 ? thMaxSafe - 0.35 : 2.1));
  const rA = (ecc * p) / (1 + ecc * Math.cos(thetaA));
  const thetaB = thetaA + Math.PI;
  const denomB = 1 + ecc * Math.cos(thetaB);
  const rB = denomB > 0.05 ? (ecc * p) / denomB : null;
  const harmonicSum = rB ? 1 / rA + 1 / rB : null;
  const harmonicExpected = 2 / (ecc * p);

  return {
    x0, x1, x2, xRefl, h,
    xTan, yTan, slopeTan,
    ecc, p, thetaA, thetaB, rA, rB,
    harmonicSum, harmonicExpected,
    conicKind: ecc < 0.985 ? 'Ellipse (e < 1)' : (ecc <= 1.015 ? 'Parabola (e ≈ 1)' : 'Hyperbola (e > 1)')
  };
}

function renderCalculus(c, theme) {
  const q = computeCalculusQuantities();

  drawStudioChrome(
    c,
    theme,
    MODEL_META.calculus.tag,
    `Symmetry: x₁ + x₂ = ${(q.x1 + q.x2).toFixed(2)} > 2x₀ = ${(2 * q.x0).toFixed(2)}`,
    `f(x)=(x-x₀)-ln(1+x-x₀) · x₀=${q.x0.toFixed(2)} · Conic e=${q.ecc.toFixed(2)} · 1/|AF|+1/|BF|=2/(ep)=${q.harmonicExpected.toFixed(3)}`
  );

  // LEFT CARD: Shifted Extrema Symmetry Folding
  drawCardPanel(
    c,
    theme,
    48,
    102,
    892,
    904,
    'Shifted Extrema & Symmetry Folding',
    `x₀ = ${q.x0.toFixed(2)} | f'(x₀) = 0`,
    theme.cyan
  );

  const fRect = { x: 138, y: 194, w: 766, h: 634 };
  const xMin = q.x0 - 1.15;
  const xMax = q.x0 + 2.75;
  const xTicks = [
    Number((q.x0 - 1).toFixed(1)),
    Number(q.x0.toFixed(1)),
    Number((q.x0 + 1).toFixed(1)),
    Number((q.x0 + 2).toFixed(1))
  ];
  const fMap = drawAxesBox(
    c,
    theme,
    fRect,
    xMin,
    xMax,
    -0.2,
    2.2,
    xTicks,
    [0, 0.5, 1.0, 1.5, 2.0],
    'x (Shifted by x₀)',
    'f(x) = (x - x₀) - ln(1 + x - x₀)'
  );

  c.save();
  c.beginPath();
  c.rect(fRect.x, fRect.y, fRect.w, fRect.h);
  c.clip();

  // Plot f(x)
  const fPts = [];
  for (let i = 0; i <= 260; i += 1) {
    const xv = xMin + ((xMax - xMin) * i) / 260;
    const fv = shiftedExtremaF(xv, q.x0);
    if (fv !== null && fv <= 2.35) {
      fPts.push([fMap.toPxX(xv), fMap.toPxY(fv)]);
    }
  }
  drawGlowPath(c, fPts, theme.cyan, 4, theme.isDark);

  // Plot symmetric reflection F_refl(x) = f(2x0 - x) for x > x0
  const reflPts = [];
  for (let i = 0; i <= 160; i += 1) {
    const xv = q.x0 + (0.98 * i) / 160;
    const fv = shiftedExtremaF(2 * q.x0 - xv, q.x0);
    if (fv !== null && fv <= 2.35) {
      reflPts.push([fMap.toPxX(xv), fMap.toPxY(fv)]);
    }
  }
  drawGlowPath(c, reflPts, theme.amber, 2.6, theme.isDark, true);

  // Tangent line at xTan
  const tPts = [
    [fMap.toPxX(q.xTan - 0.8), fMap.toPxY(q.yTan - 0.8 * q.slopeTan)],
    [fMap.toPxX(q.xTan + 0.8), fMap.toPxY(q.yTan + 0.8 * q.slopeTan)]
  ];
  drawGlowPath(c, tPts, theme.emerald, 2.8, theme.isDark);
  drawGlowDot(c, fMap.toPxX(q.xTan), fMap.toPxY(q.yTan), 6, theme.emerald, theme.isDark);

  // Horizontal level line y = h intersecting x1, xRefl, x2
  c.strokeStyle = theme.isDark ? 'rgba(248, 250, 252, 0.5)' : 'rgba(15, 23, 42, 0.45)';
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(fMap.toPxX(q.x1), fMap.toPxY(q.h));
  c.lineTo(fMap.toPxX(q.x2), fMap.toPxY(q.h));
  c.stroke();

  // Drop verticals
  c.setLineDash([5, 5]);
  for (const [xv, col] of [[q.x1, theme.cyanSoft], [q.xRefl, theme.amber], [q.x2, theme.cyan]]) {
    c.strokeStyle = col;
    c.beginPath();
    c.moveTo(fMap.toPxX(xv), fMap.toPxY(q.h));
    c.lineTo(fMap.toPxX(xv), fMap.toPxY(0));
    c.stroke();
  }
  c.setLineDash([]);

  drawGlowDot(c, fMap.toPxX(q.x0), fMap.toPxY(0), 7, theme.text, theme.isDark);
  drawGlowDot(c, fMap.toPxX(q.x1), fMap.toPxY(q.h), 7, theme.cyanSoft, theme.isDark);
  drawGlowDot(c, fMap.toPxX(q.xRefl), fMap.toPxY(q.h), 6, theme.amber, theme.isDark);
  drawGlowDot(c, fMap.toPxX(q.x2), fMap.toPxY(q.h), 7, theme.cyan, theme.isDark);
  c.restore();

  // Shifted Extrema Proof Readout Bar
  drawRoundRectPath(c, 84, 894, 820, 86, 10);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.stroke();
  c.font = '600 18px "JetBrains Mono", monospace';
  c.fillStyle = theme.cyanSoft;
  c.fillText(`x₁ = ${q.x1.toFixed(2)}   |   2x₀−x₁ = ${q.xRefl.toFixed(2)}   |   x₂ = ${q.x2.toFixed(2)}`, 112, 922);
  c.fillStyle = theme.emerald;
  c.fillText(`Verified: (x₁ + x₂)/2 = ${((q.x1 + q.x2) * 0.5).toFixed(3)} > x₀ = ${q.x0.toFixed(2)}   ·   Slope f'(xₜ) = ${q.slopeTan.toFixed(2)}`, 112, 954);

  // RIGHT CARD: Conic Focal Chord & Optical Harmonic Law
  drawCardPanel(
    c,
    theme,
    980,
    102,
    892,
    904,
    'Conic Focal Chord & Optical Harmonic Law',
    q.conicKind,
    theme.amber
  );

  const viewSpan = q.ecc < 0.92 ? Math.max(3.6, (q.ecc * q.p) / (1 - q.ecc) * 0.62 + 1.8) : 4.6;
  const cRect = { x: 1068, y: 194, w: 766, h: 634 };
  const cxMin = -viewSpan * 1.15;
  const cxMax = Math.max(2.3, viewSpan * 0.65);
  const cySpan = ((cxMax - cxMin) * cRect.h) / cRect.w * 0.5;
  const cMap = drawAxesBox(
    c,
    theme,
    cRect,
    cxMin,
    cxMax,
    -cySpan,
    cySpan,
    [-4, -2, 0, 2],
    [-2, 0, 2],
    'Horizontal Optical Axis',
    'Transverse Axis'
  );

  c.save();
  c.beginPath();
  c.rect(cRect.x, cRect.y, cRect.w, cRect.h);
  c.clip();

  // Directrix line x = p
  const pxDir = cMap.toPxX(q.p);
  c.strokeStyle = theme.amber;
  c.setLineDash([8, 6]);
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(pxDir, cRect.y);
  c.lineTo(pxDir, cRect.y + cRect.h);
  c.stroke();
  c.setLineDash([]);
  c.font = '600 15px "JetBrains Mono", monospace';
  c.fillStyle = theme.amberSoft;
  c.textAlign = 'right';
  c.fillText('Directrix x = p', pxDir - 10, cRect.y + 24);
  c.textAlign = 'left';

  // Plot Conic curve r(theta)
  let seg = [];
  for (let i = 0; i <= 360; i += 1) {
    const th = (i / 360) * Math.PI * 2;
    const denom = 1 + q.ecc * Math.cos(th);
    if (denom > 0.08) {
      const rv = (q.ecc * q.p) / denom;
      if (rv > 0 && rv < 25) {
        seg.push([cMap.toPxX(rv * Math.cos(th)), cMap.toPxY(rv * Math.sin(th))]);
        continue;
      }
    }
    if (seg.length > 1) drawGlowPath(c, seg, theme.cyan, 3.6, theme.isDark);
    seg = [];
  }
  if (seg.length > 1) drawGlowPath(c, seg, theme.cyan, 3.6, theme.isDark);

  // Focus F(0, 0) & Endpoint A
  const ax = q.rA * Math.cos(q.thetaA);
  const ay = q.rA * Math.sin(q.thetaA);
  const pF = [cMap.toPxX(0), cMap.toPxY(0)];
  const pA = [cMap.toPxX(ax), cMap.toPxY(ay)];

  if (q.rB !== null) {
    const bx = q.rB * Math.cos(q.thetaB);
    const by = q.rB * Math.sin(q.thetaB);
    const pB = [cMap.toPxX(bx), cMap.toPxY(by)];
    drawGlowPath(c, [pA, pB], theme.amber, 3.2, theme.isDark);

    // Animated optical pulse along F -> A -> B
    const pulse = (state.elapsed * 0.85) % 1;
    const pxRay = pF[0] + (pA[0] - pF[0]) * pulse;
    const pyRay = pF[1] + (pA[1] - pF[1]) * pulse;
    drawGlowDot(c, pxRay, pyRay, 5, theme.emerald, theme.isDark);
    drawGlowDot(c, pB[0], pB[1], 7, theme.amberSoft, theme.isDark);
  } else {
    drawGlowPath(c, [pF, pA], theme.amber, 3.2, theme.isDark);
  }

  drawGlowDot(c, pF[0], pF[1], 7, theme.emerald, theme.isDark);
  drawGlowDot(c, pA[0], pA[1], 7, theme.cyanSoft, theme.isDark);

  c.font = '700 16px "JetBrains Mono", monospace';
  c.fillStyle = theme.emerald;
  c.fillText('F', pF[0] - 24, pF[1] + 22);
  c.fillStyle = theme.cyanSoft;
  c.fillText('A', pA[0] + 14, pA[1] - 12);
  c.restore();

  // Conic Readout Bar
  drawRoundRectPath(c, 1016, 894, 820, 86, 10);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.stroke();
  c.font = '600 18px "JetBrains Mono", monospace';
  c.fillStyle = theme.amberSoft;
  c.fillText(
    q.rB !== null
      ? `|AF| = ${q.rA.toFixed(3)}   |   |BF| = ${q.rB.toFixed(3)}   |   θ = ${(q.thetaA * 180 / Math.PI).toFixed(1)}°`
      : `|AF| = ${q.rA.toFixed(3)}   |   Hyperbolic Open Ray (θ = ${(q.thetaA * 180 / Math.PI).toFixed(1)}°)`,
    1044,
    922
  );
  c.fillStyle = theme.emerald;
  c.fillText(
    q.harmonicSum !== null
      ? `Harmonic Law: 1/|AF| + 1/|BF| = ${q.harmonicSum.toFixed(4)} = 2/(ep) (${q.harmonicExpected.toFixed(4)})`
      : `Conic Polar Invariant: 2/(ep) = ${q.harmonicExpected.toFixed(4)}`,
    1044,
    954
  );
}

// ---------------------------------------------------------------------------
// MODEL 4: 8x8 2D Cosine Basis (JPEG Wave Explorer)
// ---------------------------------------------------------------------------
const ZIGZAG_64 = (() => {
  const order = [];
  for (let s = 0; s <= 14; s += 1) {
    if (s % 2 === 0) {
      for (let u = Math.min(s, 7); u >= Math.max(0, s - 7); u -= 1) {
        order.push([u, s - u]);
      }
    } else {
      for (let u = Math.max(0, s - 7); u <= Math.min(s, 7); u += 1) {
        order.push([u, s - u]);
      }
    }
  }
  return order;
})();

const DCT_BASIS_8X8 = (() => {
  // 8x8 orthonormal 1D matrix C[u][x]
  const c1d = [];
  for (let u = 0; u < 8; u += 1) {
    const row = [];
    const alpha = u === 0 ? Math.sqrt(1 / 8) : Math.sqrt(2 / 8);
    for (let x = 0; x < 8; x += 1) {
      row.push(alpha * Math.cos(((2 * x + 1) * u * Math.PI) / 16));
    }
    c1d.push(row);
  }
  const basis2d = [];
  for (let u = 0; u < 8; u += 1) {
    for (let v = 0; v < 8; v += 1) {
      const mat = new Float32Array(64);
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          mat[y * 8 + x] = c1d[u][x] * c1d[v][y];
        }
      }
      basis2d.push(mat);
    }
  }
  return { c1d, basis2d };
})();

function buildPattern32x32(patternKey) {
  const N = 32;
  const img = new Float32Array(N * N);
  for (let y = 0; y < N; y += 1) {
    const yn = (y / (N - 1)) * 2 - 1;
    for (let x = 0; x < N; x += 1) {
      const xn = (x / (N - 1)) * 2 - 1;
      let val = 0;
      if (patternKey === 'interferogram') {
        const r1 = Math.hypot(xn + 0.35, yn + 0.15);
        const r2 = Math.hypot(xn - 0.35, yn - 0.15);
        const ring = 0.5 + 0.5 * Math.cos(10.5 * r1 - 9.0 * r2);
        const env = Math.exp(-0.9 * (xn * xn + yn * yn));
        val = 0.15 + 0.85 * env * ring;
      } else if (patternKey === 'airfoil') {
        const dx = xn - 0.05;
        const dy = yn;
        const camber = 0.12 * (1 - dx * dx);
        const halfThick = dx > -0.75 && dx < 0.85
          ? 0.32 * Math.sqrt(Math.max(0, (dx + 0.75) / 1.6)) * (0.85 - dx)
          : -1;
        const inside = Math.abs(dy - camber) < halfThick;
        val = inside ? 0.92 : (0.22 + 0.18 * Math.sin(3.2 * yn) * Math.cos(2.5 * xn));
      } else {
        // Quantum Crest
        const r = Math.hypot(xn, yn);
        const th = Math.atan2(yn, xn);
        const crest = Math.cos(4 * th) * Math.exp(-2.8 * (r - 0.52) ** 2);
        const core = Math.exp(-12 * r * r);
        val = Math.max(0, Math.min(1, 0.25 + 0.55 * core + 0.45 * crest));
      }
      img[y * N + x] = Math.max(0, Math.min(1, val));
    }
  }
  return img;
}

function getDctPatternData(patternKey) {
  if (state.dct.cache && state.dct.cacheKey === patternKey) {
    return state.dct.cache;
  }
  const N = 32;
  const target = buildPattern32x32(patternKey);
  const blockCoeffs = []; // 16 blocks, each 64 coeffs indexed u*8+v

  const modeEnergy = new Float32Array(64);
  let totalEnergy = 0;

  for (let by = 0; by < 4; by += 1) {
    for (let bx = 0; bx < 4; bx += 1) {
      const coeffs = new Float32Array(64);
      for (let u = 0; u < 8; u += 1) {
        for (let v = 0; v < 8; v += 1) {
          const basis = DCT_BASIS_8X8.basis2d[u * 8 + v];
          let sum = 0;
          for (let y = 0; y < 8; y += 1) {
            const gy = by * 8 + y;
            for (let x = 0; x < 8; x += 1) {
              sum += target[gy * N + (bx * 8 + x)] * basis[y * 8 + x];
            }
          }
          coeffs[u * 8 + v] = sum;
          totalEnergy += sum * sum;
        }
      }
      blockCoeffs.push(coeffs);
    }
  }

  // Accumulate incremental reconstructions for K = 1..64
  const reconByK = [];
  const energyPctByK = [];
  const psnrByK = [];
  const running = new Float32Array(N * N);
  let cumEnergy = 0;

  for (let k = 0; k < 64; k += 1) {
    const [u, v] = ZIGZAG_64[k];
    const basis = DCT_BASIS_8X8.basis2d[u * 8 + v];
    let kEnergy = 0;

    let bIdx = 0;
    for (let by = 0; by < 4; by += 1) {
      for (let bx = 0; bx < 4; bx += 1) {
        const cVal = blockCoeffs[bIdx][u * 8 + v];
        kEnergy += cVal * cVal;
        for (let y = 0; y < 8; y += 1) {
          const gy = by * 8 + y;
          for (let x = 0; x < 8; x += 1) {
            running[gy * N + (bx * 8 + x)] += cVal * basis[y * 8 + x];
          }
        }
        bIdx += 1;
      }
    }

    modeEnergy[k] = kEnergy;
    cumEnergy += kEnergy;

    const snap = new Float32Array(running);
    reconByK.push(snap);
    energyPctByK.push((cumEnergy / Math.max(1e-9, totalEnergy)) * 100);

    let mse = 0;
    for (let p = 0; p < N * N; p += 1) {
      const clamped = Math.max(0, Math.min(1, snap[p]));
      const diff = target[p] - clamped;
      mse += diff * diff;
    }
    mse /= N * N;
    psnrByK.push(mse < 1e-10 ? 99.9 : 10 * Math.log10(1.0 / mse));
  }

  let spatialEnergy = 0;
  for (let p = 0; p < N * N; p += 1) spatialEnergy += target[p] * target[p];
  const parsevalResidual = Math.abs(totalEnergy - spatialEnergy);

  const cache = { target, reconByK, energyPctByK, psnrByK, modeEnergy, totalEnergy, parsevalResidual };
  state.dct.cache = cache;
  state.dct.cacheKey = patternKey;
  return cache;
}

function ensureDctTileBitmaps(theme) {
  const existing = theme.isDark ? state.dct.tileCanvasesDark : state.dct.tileCanvasesPaper;
  if (existing) return existing;

  const tiles = [];
  for (let u = 0; u < 8; u += 1) {
    for (let v = 0; v < 8; v += 1) {
      const basis = DCT_BASIS_8X8.basis2d[u * 8 + v];
      const off = document.createElement('canvas');
      off.width = 48;
      off.height = 48;
      const oc = off.getContext('2d');
      const cell = 6;
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const val = basis[y * 8 + x] * 4.0; // scale [-0.25..0.25] -> [-1..1]
          const t = Math.max(0, Math.min(1, 0.5 + 0.5 * val));
          if (theme.isDark) {
            const r = Math.round(8 + 240 * Math.max(0, t - 0.5) * 1.4);
            const g = Math.round(25 + 175 * t);
            const b = Math.round(60 + 195 * Math.min(1, t * 1.2));
            oc.fillStyle = `rgb(${r},${g},${b})`;
          } else {
            const lum = Math.round(25 + 222 * t);
            oc.fillStyle = `rgb(${lum},${lum},${Math.min(255, lum + 6)})`;
          }
          oc.fillRect(x * cell, y * cell, cell, cell);
        }
      }
      tiles.push(off);
    }
  }
  if (theme.isDark) state.dct.tileCanvasesDark = tiles;
  else state.dct.tileCanvasesPaper = tiles;
  return tiles;
}

function draw32x32Image(c, theme, data32, x, y, size) {
  const N = 32;
  const cell = size / N;
  for (let py = 0; py < N; py += 1) {
    for (let px = 0; px < N; px += 1) {
      const v = Math.max(0, Math.min(1, data32[py * N + px]));
      if (theme.isDark) {
        const r = Math.round(8 + 240 * Math.pow(v, 1.5));
        const g = Math.round(20 + 190 * v);
        const b = Math.round(45 + 210 * Math.sqrt(v));
        c.fillStyle = `rgb(${r},${g},${b})`;
      } else {
        const r = Math.round(250 - 220 * v);
        const g = Math.round(247 - 175 * v);
        const b = Math.round(240 - 115 * v);
        c.fillStyle = `rgb(${r},${g},${b})`;
      }
      c.fillRect(x + px * cell, y + py * cell, Math.ceil(cell), Math.ceil(cell));
    }
  }
  c.strokeStyle = theme.border;
  c.lineWidth = 2;
  c.strokeRect(x, y, size, size);
}

function computeDctQuantities() {
  const k = Math.max(1, Math.min(64, Math.round(state.dct.kWaves)));
  const data = getDctPatternData(state.dct.pattern);
  const [activeU, activeV] = ZIGZAG_64[k - 1];
  return {
    k,
    activeU,
    activeV,
    energyPct: data.energyPctByK[k - 1],
    psnr: data.psnrByK[k - 1],
    compressionRatio: 64 / k,
    parsevalResidual: data.parsevalResidual,
    data
  };
}

function renderDct(c, theme) {
  const q = computeDctQuantities();
  const tiles = ensureDctTileBitmaps(theme);

  drawStudioChrome(
    c,
    theme,
    MODEL_META.dct.tag,
    `Parseval Residual ||R|| = ${q.parsevalResidual.toExponential(1)}`,
    `8×8 2D Orthonormal DCT-II · K = ${q.k}/64 Waves · Active Mode (u=${q.activeU}, v=${q.activeV}) · Energy = ${q.energyPct.toFixed(1)}%`
  );

  // LEFT CARD: 8x8 Basis Matrix Gallery
  drawCardPanel(
    c,
    theme,
    48,
    102,
    892,
    904,
    '8×8 Orthonormal 2D Cosine Basis Matrix',
    `Retained: ${q.k} / 64 Zig-Zag Waves`,
    theme.cyan
  );

  const gridX = 114;
  const gridY = 200;
  const cellPitch = 96;
  const tileSz = 82;

  // Map (u, v) -> zig-zag rank 1..64
  const rankGrid = new Int32Array(64);
  for (let i = 0; i < 64; i += 1) {
    const [u, v] = ZIGZAG_64[i];
    rankGrid[v * 8 + u] = i + 1; // col u, row v
  }

  for (let v = 0; v < 8; v += 1) {
    for (let u = 0; u < 8; u += 1) {
      const rank = rankGrid[v * 8 + u];
      const tx = gridX + u * cellPitch;
      const ty = gridY + v * cellPitch;
      const isActive = rank <= q.k;
      const isCurrent = rank === q.k;

      c.save();
      c.globalAlpha = isActive ? 1.0 : 0.24;
      c.drawImage(tiles[u * 8 + v], tx, ty, tileSz, tileSz);
      c.restore();

      c.save();
      c.strokeStyle = isCurrent ? theme.amber : (isActive ? theme.cyan : theme.border);
      c.lineWidth = isCurrent ? 4 : (isActive ? 2 : 1);
      c.strokeRect(tx, ty, tileSz, tileSz);

      // Rank pill
      const rankStr = String(rank);
      c.font = '700 12px "JetBrains Mono", monospace';
      const rw = c.measureText(rankStr).width + 8;
      c.fillStyle = theme.isDark ? 'rgba(5, 8, 20, 0.78)' : 'rgba(255, 255, 255, 0.85)';
      c.fillRect(tx + 2, ty + 2, rw, 16);
      c.fillStyle = isCurrent ? theme.amberSoft : (isActive ? theme.cyanSoft : theme.muted);
      c.textBaseline = 'top';
      c.fillText(rankStr, tx + 6, ty + 4);
      c.restore();
    }
  }

  // Zig-zag path line connecting 1..K
  if (q.k > 1) {
    const zzPts = [];
    for (let i = 0; i < q.k; i += 1) {
      const [u, v] = ZIGZAG_64[i];
      zzPts.push([gridX + u * cellPitch + tileSz * 0.5, gridY + v * cellPitch + tileSz * 0.5]);
    }
    c.save();
    c.strokeStyle = theme.amberSoft;
    c.globalAlpha = 0.72;
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(zzPts[0][0], zzPts[0][1]);
    for (let i = 1; i < zzPts.length; i += 1) c.lineTo(zzPts[i][0], zzPts[i][1]);
    c.stroke();
    c.restore();
  }

  // RIGHT-TOP CARD: Target vs K-Wave Partial Reconstruction
  drawCardPanel(
    c,
    theme,
    972,
    102,
    900,
    476,
    'Target Signal vs K-Wave Reconstruction',
    `PSNR: ${q.k === 64 ? '∞' : q.psnr.toFixed(1)} dB · ${q.compressionRatio.toFixed(1)}×`,
    theme.amber
  );

  const reconData = q.data.reconByK[q.k - 1];
  const imgSize = 272;
  draw32x32Image(c, theme, q.data.target, 1018, 218, imgSize);
  draw32x32Image(c, theme, reconData, 1326, 218, imgSize);

  // Active Basis Tile Preview
  const activeTile = tiles[q.activeU * 8 + q.activeV];
  c.drawImage(activeTile, 1644, 240, 176, 176);
  c.strokeStyle = theme.amber;
  c.lineWidth = 3;
  c.strokeRect(1644, 240, 176, 176);

  c.font = '600 17px Inter, sans-serif';
  c.fillStyle = theme.text;
  c.textBaseline = 'top';
  c.fillText('Reference Target (64/64)', 1046, 504);
  c.fillStyle = theme.cyanSoft;
  c.fillText(`Reconstructed (${q.k}/64)`, 1356, 504);
  c.fillStyle = theme.amberSoft;
  c.fillText(`Mode (u=${q.activeU}, v=${q.activeV})`, 1656, 434);

  // RIGHT-BOTTOM CARD: Spectral Energy Spectrum
  drawCardPanel(
    c,
    theme,
    972,
    602,
    900,
    404,
    'Zig-Zag Spectral Energy Capture',
    `${q.energyPct.toFixed(2)}% Captured`,
    theme.emerald
  );

  const barBox = { x: 1032, y: 694, w: 790, h: 196 };
  c.fillStyle = theme.cardWell;
  c.fillRect(barBox.x, barBox.y, barBox.w, barBox.h);
  c.strokeStyle = theme.border;
  c.strokeRect(barBox.x, barBox.y, barBox.w, barBox.h);

  const maxModeE = Math.max(1e-6, ...q.data.modeEnergy.slice(1)); // exclude DC domination so AC peaks show
  const bw = (barBox.w - 20) / 64;
  for (let i = 0; i < 64; i += 1) {
    const norm = i === 0 ? 1.0 : Math.min(1.0, Math.sqrt(q.data.modeEnergy[i] / maxModeE));
    const bh = Math.max(4, norm * (barBox.h - 24));
    const bx = barBox.x + 10 + i * bw;
    const by = barBox.y + barBox.h - 8 - bh;
    const isCur = i === q.k - 1;
    const isRetained = i < q.k;
    c.fillStyle = isCur ? theme.amber : (isRetained ? theme.emerald : (theme.isDark ? '#1e293b' : '#cbd5e1'));
    c.fillRect(bx, by, Math.max(3, bw - 3), bh);
  }

  c.font = '700 18px "JetBrains Mono", monospace';
  c.fillStyle = theme.emerald;
  c.fillText(`Energy Retained: ${q.energyPct.toFixed(2)}%   |   PSNR: ${q.k === 64 ? '∞' : q.psnr.toFixed(1)} dB   |   Ratio: ${(64 / q.k).toFixed(1)} : 1`, 1032, 922);
}

// ---------------------------------------------------------------------------
// Model 5: Quantum Bloch Sphere & Lindblad Master Equation Decoherence
// ---------------------------------------------------------------------------
function computeBlochStateAt(t, omega, gamma1, gammaPhi) {
  // Exact analytical solution for initial |+> = (1, 0, 0) under H = (Ω/2)σ_z, T1=1/γ1, T2=1/(γ1/2+γφ)
  const gamma2 = 0.5 * gamma1 + gammaPhi;
  const envXY = Math.exp(-gamma2 * t);
  const rx = envXY * Math.cos(omega * t);
  const ry = envXY * Math.sin(omega * t);
  const rz = 1.0 - Math.exp(-gamma1 * t);
  const purity = 0.5 * (1.0 + rx * rx + ry * ry + rz * rz);
  const coherence = 0.5 * Math.hypot(rx, ry);
  const pExcited = 0.5 * (1.0 - rz);
  return { rx, ry, rz, purity, coherence, pExcited, t2Eff: gamma2 > 1e-6 ? 1.0 / gamma2 : Infinity, t1Eff: gamma1 > 1e-6 ? 1.0 / gamma1 : Infinity };
}

function renderBloch(c, theme) {
  const { omega, gamma1, gammaPhi, simTime, tMax } = state.bloch;
  const cur = computeBlochStateAt(simTime, omega, gamma1, gammaPhi);
  drawStudioChrome(
    c,
    theme,
    MODEL_META.bloch.tag,
    `Tr(ρ²) = ${cur.purity.toFixed(3)}`,
    'dr/dt = Ω×r − (γ₁/2 + γ_φ)(r_x, r_y) − γ₁(r_z − 1)ẑ   |   T₂* ≤ 2T₁'
  );

  // Left card: 3D Isometric Bloch Sphere
  drawRoundRectPath(c, 52, 108, 860, 888, 18);
  c.fillStyle = theme.card;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 2;
  c.stroke();

  c.font = '700 22px Inter, sans-serif';
  c.fillStyle = theme.text;
  c.fillText('3D Bloch Vector Trajectory  r(t)', 86, 152);
  c.font = '500 16px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.fillText(`t = ${simTime.toFixed(2)} / ${tMax.toFixed(1)}   |   Ω = ${omega.toFixed(2)}   γ₁ = ${gamma1.toFixed(2)}   γ_φ = ${gammaPhi.toFixed(2)}`, 86, 184);

  const cx = 482;
  const cy = 560;
  const R = 290;
  const yaw = 0.62 + 0.16 * Math.sin(state.elapsed * 0.25);
  const pitch = 0.34;
  const proj = (x, y, z) => {
    const x1 = x * Math.cos(yaw) - y * Math.sin(yaw);
    const y1 = x * Math.sin(yaw) + y * Math.cos(yaw);
    const z2 = z * Math.cos(pitch) - y1 * Math.sin(pitch);
    return [cx + x1 * R, cy - z2 * R];
  };

  // Outer sphere silhouette
  c.save();
  const sGrad = c.createRadialGradient(cx - 80, cy - 90, 20, cx, cy, R);
  sGrad.addColorStop(0, theme.isDark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(15, 76, 129, 0.08)');
  sGrad.addColorStop(1, theme.isDark ? 'rgba(15, 23, 42, 0.28)' : 'rgba(148, 163, 184, 0.08)');
  c.fillStyle = sGrad;
  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = theme.isDark ? 'rgba(125, 211, 252, 0.32)' : 'rgba(15, 76, 129, 0.28)';
  c.lineWidth = 2;
  c.stroke();

  // Equatorial & meridian wireframes
  const drawRing = (pts, alpha = 0.35, dashed = false) => {
    c.save();
    c.globalAlpha = alpha;
    if (dashed) c.setLineDash([6, 6]);
    c.strokeStyle = theme.axis;
    c.lineWidth = 1.6;
    c.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1])));
    c.stroke();
    c.restore();
  };
  const eqPts = [];
  const mxzPts = [];
  const myzPts = [];
  for (let i = 0; i <= 96; i += 1) {
    const a = (i / 96) * Math.PI * 2;
    eqPts.push(proj(Math.cos(a), Math.sin(a), 0));
    mxzPts.push(proj(Math.cos(a), 0, Math.sin(a)));
    myzPts.push(proj(0, Math.cos(a), Math.sin(a)));
  }
  drawRing(eqPts, 0.65, false);
  drawRing(mxzPts, 0.28, true);
  drawRing(myzPts, 0.28, true);

  // Basis axes
  const drawAxis = (p1, p2, label, lx, ly) => {
    const a = proj(p1[0], p1[1], p1[2]);
    const b = proj(p2[0], p2[1], p2[2]);
    c.strokeStyle = theme.muted;
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.stroke();
    const lp = proj(lx, ly, p2[2] * 1.12);
    c.font = '700 18px "JetBrains Mono", monospace';
    c.fillStyle = theme.text;
    c.textAlign = 'center';
    c.fillText(label, lp[0], lp[1]);
    c.textAlign = 'left';
  };
  drawAxis([0, 0, -1], [0, 0, 1], '|0⟩', 0, 0);
  drawAxis([-1, 0, 0], [1, 0, 0], '|+⟩', 1.13, 0);
  drawAxis([0, -1, 0], [0, 1, 0], '|+i⟩', 0, 1.13);
  const p1Lbl = proj(0, 0, -1.14);
  c.font = '700 18px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.fillText('|1⟩', p1Lbl[0], p1Lbl[1]);
  c.textAlign = 'left';

  // Decoherence spiral trail
  const trailPts = [];
  const steps = 220;
  for (let i = 0; i <= steps; i += 1) {
    const ti = (i / steps) * simTime;
    const s = computeBlochStateAt(ti, omega, gamma1, gammaPhi);
    trailPts.push(proj(s.rx, s.ry, s.rz));
  }
  drawGlowPath(c, trailPts, theme.cyan, 3.2, theme.isDark);

  // Drop shadow onto equatorial plane & live Bloch vector arrow
  const origin = proj(0, 0, 0);
  const tip = proj(cur.rx, cur.ry, cur.rz);
  const eqShadow = proj(cur.rx, cur.ry, 0);
  drawGlowPath(c, [tip, eqShadow], theme.amber, 1.8, false, true);
  drawGlowPath(c, [origin, eqShadow], theme.amber, 1.4, false, true);
  drawGlowPath(c, [origin, tip], theme.amber, 5.0, theme.isDark);
  drawGlowDot(c, tip[0], tip[1], 11, theme.amber, theme.isDark);
  drawGlowDot(c, eqShadow[0], eqShadow[1], 5, theme.cyan, false);
  c.restore();

  // Right card: Time-Domain Decoherence & Purity Curves
  drawRoundRectPath(c, 944, 108, 924, 888, 18);
  c.fillStyle = theme.card;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 2;
  c.stroke();

  c.font = '700 22px Inter, sans-serif';
  c.fillStyle = theme.text;
  c.fillText('Lindblad Purity, Coherence & Population', 980, 152);
  c.font = '500 16px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.fillText(`T₁ = ${Number.isFinite(cur.t1Eff) ? cur.t1Eff.toFixed(2) : '∞'}   |   T₂* = ${Number.isFinite(cur.t2Eff) ? cur.t2Eff.toFixed(2) : '∞'}   |   |r| = ${Math.hypot(cur.rx, cur.ry, cur.rz).toFixed(3)}`, 980, 184);

  const px = 1020;
  const py = 240;
  const pw = 804;
  const ph = 540;
  drawRoundRectPath(c, px, py, pw, ph, 12);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.5;
  c.stroke();

  // Horizontal grid
  for (let g = 0; g <= 4; g += 1) {
    const yy = py + (g / 4) * ph;
    c.strokeStyle = theme.grid;
    c.beginPath();
    c.moveTo(px, yy);
    c.lineTo(px + pw, yy);
    c.stroke();
    c.font = '500 14px "JetBrains Mono", monospace';
    c.fillStyle = theme.muted;
    c.textAlign = 'right';
    c.fillText((1.0 - g * 0.25).toFixed(2), px - 12, yy + 4);
  }
  c.textAlign = 'left';

  const purityPts = [];
  const cohPts = [];
  const popPts = [];
  for (let i = 0; i <= 200; i += 1) {
    const ti = (i / 200) * tMax;
    const s = computeBlochStateAt(ti, omega, gamma1, gammaPhi);
    const xx = px + (ti / tMax) * pw;
    purityPts.push([xx, py + (1.0 - s.purity) * ph]);
    cohPts.push([xx, py + (1.0 - s.coherence * 2.0) * ph]); // scaled 0..1 as 2|ρ01|
    popPts.push([xx, py + (1.0 - s.pExcited) * ph]);
  }
  drawGlowPath(c, purityPts, theme.emerald, 3.6, theme.isDark);
  drawGlowPath(c, cohPts, theme.cyan, 3.2, theme.isDark);
  drawGlowPath(c, popPts, theme.amber, 2.8, theme.isDark, true);

  // Live time cursor
  const curX = px + (simTime / tMax) * pw;
  drawGlowPath(c, [[curX, py], [curX, py + ph]], theme.rose, 2.2, false, true);
  drawGlowDot(c, curX, py + (1.0 - cur.purity) * ph, 8, theme.emerald, theme.isDark);
  drawGlowDot(c, curX, py + (1.0 - cur.coherence * 2.0) * ph, 8, theme.cyan, theme.isDark);
  drawGlowDot(c, curX, py + (1.0 - cur.pExcited) * ph, 7, theme.amber, theme.isDark);

  // Legend badges
  const legends = [
    ['Purity Tr(ρ²)', cur.purity.toFixed(3), theme.emerald],
    ['2|ρ₀₁| Coherence', (cur.coherence * 2.0).toFixed(3), theme.cyan],
    ['Excited P₁ = (1−r_z)/2', cur.pExcited.toFixed(3), theme.amber]
  ];
  legends.forEach(([lbl, val, col], idx) => {
    const lx = 980 + idx * 288;
    const ly = 830;
    drawRoundRectPath(c, lx, ly, 270, 118, 12);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    drawGlowDot(c, lx + 24, ly + 36, 7, col, theme.isDark);
    c.font = '600 15px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.fillText(lbl, lx + 42, ly + 40);
    c.font = '700 30px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, lx + 24, ly + 88);
  });
}

// ---------------------------------------------------------------------------
// Model 6: 1D Topological SSH Winding Loop & Exact N=16 Jacobi Eigensolver
// ---------------------------------------------------------------------------
function jacobiSymmetricEigen(matrix) {
  const n = matrix.length;
  const A = matrix.map((r) => r.slice());
  const V = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1.0 : 0.0))
  );
  for (let iter = 0; iter < 60 * n; iter += 1) {
    let p = 0;
    let q = 1;
    let maxVal = 0.0;
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        const av = Math.abs(A[i][j]);
        if (av > maxVal) { maxVal = av; p = i; q = j; }
      }
    }
    if (maxVal < 1e-10) break;
    const diff = A[q][q] - A[p][p];
    const t = Math.abs(diff) < 1e-12
      ? (A[p][q] >= 0 ? 1 : -1)
      : (2 * A[p][q]) / (diff + Math.sign(diff || 1) * Math.sqrt(diff * diff + 4 * A[p][q] * A[p][q]));
    const cs = 1.0 / Math.sqrt(1 + t * t);
    const sn = t * cs;
    const app = A[p][p];
    const aqq = A[q][q];
    const apq = A[p][q];
    A[p][p] = cs * cs * app - 2 * sn * cs * apq + sn * sn * aqq;
    A[q][q] = sn * sn * app + 2 * sn * cs * apq + cs * cs * aqq;
    A[p][q] = 0.0;
    A[q][p] = 0.0;
    for (let k = 0; k < n; k += 1) {
      if (k === p || k === q) continue;
      const akp = A[k][p];
      const akq = A[k][q];
      A[k][p] = cs * akp - sn * akq;
      A[p][k] = A[k][p];
      A[k][q] = sn * akp + cs * akq;
      A[q][k] = A[k][q];
    }
    for (let k = 0; k < n; k += 1) {
      const vkp = V[k][p];
      const vkq = V[k][q];
      V[k][p] = cs * vkp - sn * vkq;
      V[k][q] = sn * vkp + cs * vkq;
    }
  }
  const pairs = Array.from({ length: n }, (_, i) => ({
    e: A[i][i],
    vec: V.map((row) => row[i])
  })).sort((a, b) => a.e - b.e);
  return pairs;
}

function computeSshData() {
  const { v, w, mz } = state.ssh;
  const key = `${v.toFixed(3)}|${w.toFixed(3)}|${mz.toFixed(3)}`;
  if (state.ssh.cacheKey === key && state.ssh.cache) return state.ssh.cache;

  const N = 16; // 8 unit cells × 2 sublattices
  const H = Array.from({ length: N }, () => Array(N).fill(0));
  for (let i = 0; i < N; i += 1) {
    H[i][i] = i % 2 === 0 ? mz : -mz;
    if (i < N - 1) {
      const coup = i % 2 === 0 ? v : w;
      H[i][i + 1] = coup;
      H[i + 1][i] = coup;
    }
  }
  const modes = jacobiSymmetricEigen(H);
  const edgeA = modes[N / 2 - 1];
  const edgeB = modes[N / 2];
  const density = Array.from({ length: N }, (_, j) => 0.5 * (edgeA.vec[j] ** 2 + edgeB.vec[j] ** 2));
  const bulkGap = 2 * Math.hypot(v - w, mz);
  const winding = w > v ? 1 : 0;
  const out = { modes, edgeA, edgeB, density, bulkGap, winding, N };
  state.ssh.cacheKey = key;
  state.ssh.cache = out;
  return out;
}

function renderSsh(c, theme) {
  const { v, w, mz, kCursor } = state.ssh;
  const data = computeSshData();
  const isTopo = data.winding === 1;
  drawStudioChrome(
    c,
    theme,
    MODEL_META.ssh.tag,
    isTopo ? `TOPOLOGICAL ν = 1` : `TRIVIAL ν = 0`,
    'H(k) = (v + w cos k)σ_x + w sin k σ_y + m_z σ_z   |   N = 16 Open Chain Jacobi Spectrum'
  );

  // Left card: Winding Loop in (d_x, d_y) plane
  drawRoundRectPath(c, 52, 108, 860, 888, 18);
  c.fillStyle = theme.card;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 2;
  c.stroke();

  c.font = '700 22px Inter, sans-serif';
  c.fillStyle = theme.text;
  c.fillText('Momentum-Space Winding Loop  (d_x(k), d_y(k))', 86, 152);
  drawRoundRectPath(c, 86, 172, 430, 38, 10);
  c.fillStyle = isTopo
    ? (theme.isDark ? 'rgba(52,211,153,0.16)' : 'rgba(11,99,67,0.12)')
    : (theme.isDark ? 'rgba(245,158,11,0.16)' : 'rgba(180,83,9,0.12)');
  c.fill();
  c.font = '700 16px "JetBrains Mono", monospace';
  c.fillStyle = isTopo ? theme.emerald : theme.amber;
  c.fillText(isTopo ? 'TOPOLOGICAL PHASE · Edge Modes Active' : 'TRIVIAL INSULATOR · No Zero Modes', 102, 197);

  const ox = 472;
  const oy = 575;
  const sc = 108;

  // Crosshair axes
  c.strokeStyle = theme.axis;
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(100, oy); c.lineTo(860, oy);
  c.moveTo(ox, 250); c.lineTo(ox, 900);
  c.stroke();

  // Winding circle
  const loopPts = [];
  for (let i = 0; i <= 128; i += 1) {
    const k = (i / 128) * Math.PI * 2;
    loopPts.push([ox + (v + w * Math.cos(k)) * sc, oy - w * Math.sin(k) * sc]);
  }
  drawGlowPath(c, loopPts, isTopo ? theme.emerald : theme.cyan, 4.2, theme.isDark);

  // Origin singularity (0, 0)
  drawGlowDot(c, ox, oy, 9, theme.rose, theme.isDark);
  c.font = '600 15px "JetBrains Mono", monospace';
  c.fillStyle = theme.rose;
  c.fillText('(0, 0)', ox + 14, oy + 24);

  // Animated d(k) vector
  const dx = v + w * Math.cos(kCursor);
  const dy = w * Math.sin(kCursor);
  const dTip = [ox + dx * sc, oy - dy * sc];
  drawGlowPath(c, [[ox, oy], dTip], theme.amber, 4.0, theme.isDark);
  drawGlowDot(c, dTip[0], dTip[1], 10, theme.amber, theme.isDark);
  c.fillStyle = theme.text;
  c.fillText(`d(k=${kCursor.toFixed(2)}) = (${dx.toFixed(2)}, ${dy.toFixed(2)})`, 94, 948);

  // Right card top: N=16 Eigenvalue Ladder
  drawRoundRectPath(c, 944, 108, 924, 456, 18);
  c.fillStyle = theme.card;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 2;
  c.stroke();
  c.font = '700 22px Inter, sans-serif';
  c.fillStyle = theme.text;
  c.fillText('Real-Space Open-Chain Spectrum  (N = 16)', 980, 152);
  c.font = '500 16px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.fillText(`v = ${v.toFixed(2)}  w = ${w.toFixed(2)}  m_z = ${mz.toFixed(2)}  |  E_edge = ±${Math.abs(data.edgeA.e).toFixed(4)}`, 980, 184);

  const sx = 1020;
  const sy = 220;
  const sw = 804;
  const sh = 300;
  drawRoundRectPath(c, sx, sy, sw, sh, 12);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.stroke();

  const eMax = Math.max(2.5, v + w + mz + 0.4);
  const yZero = sy + sh * 0.5;
  c.strokeStyle = theme.grid;
  c.setLineDash([6, 6]);
  c.beginPath(); c.moveTo(sx, yZero); c.lineTo(sx + sw, yZero); c.stroke();
  c.setLineDash([]);

  data.modes.forEach((m, idx) => {
    const mx = sx + 42 + (idx / (data.N - 1)) * (sw - 84);
    const my = yZero - (m.e / eMax) * (sh * 0.44);
    const isEdge = idx === data.N / 2 - 1 || idx === data.N / 2;
    drawGlowDot(c, mx, my, isEdge && isTopo ? 10 : 6.5, isEdge && isTopo ? theme.emerald : theme.cyan, theme.isDark && isEdge && isTopo);
  });

  // Right card bottom: Spatial Edge Probability Density |ψ_edge(j)|²
  drawRoundRectPath(c, 944, 592, 924, 404, 18);
  c.fillStyle = theme.card;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 2;
  c.stroke();
  c.font = '700 22px Inter, sans-serif';
  c.fillStyle = theme.text;
  c.fillText('Mid-Gap State Density  |ψ(j)|²  Across Sites j = 1..16', 980, 636);

  const bx = 994;
  const by = 670;
  const bwAll = 824;
  const bhAll = 270;
  const maxD = Math.max(0.18, ...data.density);
  const slotW = bwAll / data.N;
  data.density.forEach((d, j) => {
    const hBar = Math.max(6, (d / maxD) * (bhAll - 34));
    const rx = bx + j * slotW + 6;
    const ry = by + bhAll - 22 - hBar;
    const isEnd = j <= 1 || j >= data.N - 2;
    c.fillStyle = isTopo && isEnd ? theme.emerald : (j % 2 === 0 ? theme.cyan : theme.amber);
    drawRoundRectPath(c, rx, ry, slotW - 12, hBar, 6);
    c.fill();
    c.font = '600 13px "JetBrains Mono", monospace';
    c.fillStyle = theme.muted;
    c.textAlign = 'center';
    c.fillText(String(j + 1), rx + (slotW - 12) * 0.5, by + bhAll - 2);
  });
  c.textAlign = 'left';
}

// ---------------------------------------------------------------------------
// Model 7: Hofstadter Butterfly & Exact Harper Equation Jacobi Spectrum
// ---------------------------------------------------------------------------
const HOFSTADTER_PRESETS = [
  { p: 1, q: 3 },
  { p: 2, q: 5 },
  { p: 3, q: 8 },
  { p: 1, q: 4 },
  { p: 3, q: 7 },
  { p: 5, q: 12 }
];

function gcdInt(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function solveHarperBands(p, q, t2Ratio, t1 = 1.0) {
  const g = gcdInt(p, q);
  const pr = p / g;
  const qr = q / g;
  const alpha = pr / qr;
  const t2 = t1 * t2Ratio;

  const evalCorner = (kxSign, ky) => {
    if (qr === 2) {
      const h00 = 2 * t2 * Math.cos(ky);
      const h11 = 2 * t2 * Math.cos(2 * Math.PI * alpha + ky);
      const h01 = kxSign > 0 ? 2 * t1 : 0;
      return jacobiSymmetricEigen([
        [h00, h01],
        [h01, h11]
      ]).map((m) => m.e);
    }
    const H = Array.from({ length: qr }, () => Array(qr).fill(0));
    for (let m = 0; m < qr; m += 1) {
      H[m][m] = 2 * t2 * Math.cos(2 * Math.PI * alpha * m + ky);
      if (m < qr - 1) {
        H[m][m + 1] = t1;
        H[m + 1][m] = t1;
      }
    }
    H[0][qr - 1] = kxSign > 0 ? t1 : -t1;
    H[qr - 1][0] = kxSign > 0 ? t1 : -t1;
    return jacobiSymmetricEigen(H).map((m) => m.e);
  };

  // Real-symmetric magnetic Brillouin zone corners capture exact subband extrema
  const corners = [
    evalCorner(1, 0),
    evalCorner(1, Math.PI / qr),
    evalCorner(-1, 0),
    evalCorner(-1, Math.PI / qr)
  ];

  const bands = [];
  for (let n = 0; n < qr; n += 1) {
    let eMin = Infinity;
    let eMax = -Infinity;
    for (let ci = 0; ci < corners.length; ci += 1) {
      const v = corners[ci][n];
      if (v < eMin) eMin = v;
      if (v > eMax) eMax = v;
    }
    bands.push([eMin, eMax]);
  }
  return { p: pr, q: qr, alpha, bands };
}

function solveDiophantineChern(r, p, q) {
  // TKNN Diophantine equation: r = q * s + p * t with |t| <= q / 2
  const half = Math.floor(q / 2);
  let bestT = 0;
  for (let t = -half; t <= half; t += 1) {
    if ((r - p * t) % q === 0) {
      bestT = t;
      break;
    }
  }
  return bestT;
}

function computeHofstadterCache(t2Ratio) {
  const key = t2Ratio.toFixed(3);
  if (state.hofstadter.cacheKey === key && state.hofstadter.cache) return state.hofstadter.cache;

  const slices = [];
  const eBound = 2 * (1.0 + t2Ratio);
  // q = 2..18 exact Harper butterfly spectrum (symmetric about alpha = 0.5)
  for (let q = 2; q <= 18; q += 1) {
    for (let p = 1; p < q; p += 1) {
      if (gcdInt(p, q) !== 1) continue;
      slices.push(solveHarperBands(p, q, t2Ratio, 1.0));
    }
  }
  // Boundary points alpha = 0 and alpha = 1: single band [-2(t1+t2), +2(t1+t2)]
  const cache = { slices, eBound, key, sliceCount: slices.length };
  state.hofstadter.cacheKey = key;
  state.hofstadter.cache = cache;
  state.hofstadter.bgCacheKey = '';
  return cache;
}

function getHofstadterSliceData() {
  const { p, q, t2Ratio } = state.hofstadter;
  const g = gcdInt(p, q);
  const pr = p / g;
  const qr = q / g;
  const cur = solveHarperBands(pr, qr, t2Ratio, 1.0);
  const gaps = [];
  for (let r = 1; r < cur.bands.length; r += 1) {
    const lo = cur.bands[r - 1][1];
    const hi = cur.bands[r][0];
    const width = Math.max(0, hi - lo);
    const chern = solveDiophantineChern(r, pr, qr);
    gaps.push({ r, lo, hi, width, chern });
  }
  let maxGap = { r: 1, lo: 0, hi: 0, width: 0, chern: 0 };
  for (const gap of gaps) {
    if (gap.width > maxGap.width) maxGap = gap;
  }
  return { ...cur, rawP: p, rawQ: q, gaps, maxGap };
}

function ensureHofstadterBgCanvas(theme, cache, plotW, plotH) {
  const bgKey = `${cache.key}|${theme.isDark ? 'd' : 'p'}|${plotW}x${plotH}`;
  if (state.hofstadter.bgCanvas && state.hofstadter.bgCacheKey === bgKey) {
    return state.hofstadter.bgCanvas;
  }
  const off = document.createElement('canvas');
  off.width = plotW;
  off.height = plotH;
  const oc = off.getContext('2d');
  const eLim = Math.max(4.2, cache.eBound + 0.15);

  const toX = (a) => a * plotW;
  const toY = (e) => plotH * 0.5 - (e / (2 * eLim)) * (plotH * 0.92);

  // Subtle horizontal energy gridlines
  oc.strokeStyle = theme.isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.16)';
  oc.lineWidth = 1;
  for (let eg = -4; eg <= 4; eg += 2) {
    const yy = toY(eg);
    oc.beginPath();
    oc.moveTo(0, yy);
    oc.lineTo(plotW, yy);
    oc.stroke();
  }
  for (let ag = 0.25; ag < 1; ag += 0.25) {
    const xx = toX(ag);
    oc.beginPath();
    oc.moveTo(xx, 0);
    oc.lineTo(xx, plotH);
    oc.stroke();
  }

  // Draw crisp vertical subband intervals colored by energy & subband density
  for (const sl of cache.slices) {
    const x = toX(sl.alpha);
    const lineW = sl.q <= 5 ? 5.5 : (sl.q <= 10 ? 3.8 : 2.5);
    const alphaGlow = sl.q <= 8 ? 0.92 : 0.78;
    for (let bi = 0; bi < sl.bands.length; bi += 1) {
      const [eLo, eHi] = sl.bands[bi];
      const y1 = toY(eHi);
      const y2 = toY(eLo);
      const eMid = 0.5 * (eLo + eHi);
      const frac = Math.min(1, Math.abs(eMid) / eLim);
      let col;
      if (theme.isDark) {
        const r = Math.round(45 + 205 * Math.pow(frac, 1.3));
        const g = Math.round(188 + 45 * (1 - frac) - 45 * frac * frac);
        const b = Math.round(252 - 190 * Math.pow(frac, 1.5));
        col = `rgba(${r},${g},${b},${alphaGlow})`;
      } else {
        const r = Math.round(15 + 155 * Math.pow(frac, 1.3));
        const g = Math.round(76 + 15 * (1 - frac));
        const b = Math.round(145 - 125 * Math.pow(frac, 1.4));
        col = `rgba(${r},${g},${b},${alphaGlow})`;
      }
      oc.strokeStyle = col;
      oc.lineWidth = lineW;
      oc.lineCap = 'round';
      oc.beginPath();
      oc.moveTo(x, y1);
      oc.lineTo(x, Math.max(y1 + 1.5, y2));
      oc.stroke();
      if (theme.isDark && sl.q <= 12) {
        oc.strokeStyle = col.replace(/[\d.]+\)$/, '0.18)');
        oc.lineWidth = lineW * 2.4;
        oc.beginPath();
        oc.moveTo(x, y1);
        oc.lineTo(x, Math.max(y1 + 1.5, y2));
        oc.stroke();
      }
    }
  }

  state.hofstadter.bgCanvas = off;
  state.hofstadter.bgCacheKey = bgKey;
  return off;
}

function renderHofstadter(c, theme) {
  const { t2Ratio, kyPhase } = state.hofstadter;
  const cache = computeHofstadterCache(t2Ratio);
  const sl = getHofstadterSliceData();
  const eLim = Math.max(4.2, cache.eBound + 0.15);

  drawStudioChrome(
    c,
    theme,
    MODEL_META.hofstadter.tag,
    `α = ${sl.p}/${sl.q}  ·  Chern C = ${sl.maxGap.chern >= 0 ? '+' : ''}${sl.maxGap.chern}`,
    `Harper Equation: t₁(ψ_{m+1}+ψ_{m−1}) + 2t₂cos(2παm + k_y)ψ_m = Eψ_m   |   q = 2..18 (${cache.sliceCount} rational slices)`
  );

  // LEFT CARD: Iconic Hofstadter Butterfly Fractal
  drawCardPanel(
    c,
    theme,
    48,
    102,
    1000,
    904,
    'Hofstadter Butterfly Spectrum  E(α = p/q)',
    `t₂/t₁ = ${t2Ratio.toFixed(2)} · q = 2..18`,
    theme.cyan
  );

  const plotX = 128;
  const plotY = 198;
  const plotW = 884;
  const plotH = 682;

  c.save();
  drawRoundRectPath(c, plotX, plotY, plotW, plotH, 10);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.clip();

  const bgCanvas = ensureHofstadterBgCanvas(theme, cache, plotW, plotH);
  c.drawImage(bgCanvas, plotX, plotY);

  // Highlight active vertical slice alpha = p/q
  const sliceX = plotX + sl.alpha * plotW;
  const toPyY = (e) => plotY + plotH * 0.5 - (e / (2 * eLim)) * (plotH * 0.92);
  c.strokeStyle = theme.amber;
  c.lineWidth = 2.6;
  c.setLineDash([8, 6]);
  c.beginPath();
  c.moveTo(sliceX, plotY);
  c.lineTo(sliceX, plotY + plotH);
  c.stroke();
  c.setLineDash([]);

  // Highlight the subbands of the active slice right on top of the butterfly
  for (const [eLo, eHi] of sl.bands) {
    const y1 = toPyY(eHi);
    const y2 = toPyY(eLo);
    drawGlowPath(c, [[sliceX, y1], [sliceX, Math.max(y1 + 2, y2)]], theme.amberSoft, 7.0, theme.isDark);
  }
  c.restore();

  // Plot border & axis labels
  c.strokeStyle = theme.axis;
  c.lineWidth = 1.6;
  c.strokeRect(plotX, plotY, plotW, plotH);

  c.font = '500 15px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.textBaseline = 'top';
  [0, 0.25, 0.5, 0.75, 1.0].forEach((a) => {
    c.fillText(a === 0 ? '0' : (a === 1 ? '1' : a.toFixed(2)), plotX + a * plotW, plotY + plotH + 10);
  });
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  [-4, -2, 0, 2, 4].forEach((ev) => {
    if (Math.abs(ev) <= eLim + 0.05) {
      c.fillText(String(ev), plotX - 10, toPyY(ev));
    }
  });
  c.textAlign = 'center';
  c.font = '600 17px Inter, sans-serif';
  c.fillStyle = theme.text;
  c.fillText('Magnetic Flux per Plaquette  α = p/q = Φ / Φ₀', plotX + plotW * 0.5, plotY + plotH + 38);
  c.save();
  c.translate(plotX - 52, plotY + plotH * 0.5);
  c.rotate(-Math.PI / 2);
  c.fillText('Energy  E / t₁', 0, 0);
  c.restore();

  // Floating active slice badge
  const pillStr = `Active Slice α = ${sl.p}/${sl.q} (${sl.alpha.toFixed(3)})`;
  c.font = '700 15px "JetBrains Mono", monospace';
  const pw = c.measureText(pillStr).width + 26;
  const pxPill = Math.min(plotX + plotW - pw - 14, Math.max(plotX + 14, sliceX - pw * 0.5));
  drawRoundRectPath(c, pxPill, plotY + 14, pw, 34, 8);
  c.fillStyle = theme.isDark ? 'rgba(8, 14, 31, 0.90)' : 'rgba(255, 255, 255, 0.94)';
  c.fill();
  c.strokeStyle = theme.amber;
  c.lineWidth = 1.6;
  c.stroke();
  c.fillStyle = theme.amberSoft;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(pillStr, pxPill + pw * 0.5, plotY + 31);
  c.textAlign = 'left';

  // RIGHT-TOP CARD: Magnetic Subband Ladder & Live ky Eigenvalues
  drawCardPanel(
    c,
    theme,
    1076,
    102,
    796,
    512,
    `Subband Structure at α = ${sl.p}/${sl.q}`,
    `${sl.q} Magnetic Subbands`,
    theme.amber
  );

  // Compute live eigenvalues at sweeping ky = kyPhase (kx = 0)
  let liveEigs = [];
  if (sl.q === 2) {
    liveEigs = jacobiSymmetricEigen([
      [2 * t2Ratio * Math.cos(kyPhase), 2],
      [2, 2 * t2Ratio * Math.cos(2 * Math.PI * sl.alpha + kyPhase)]
    ]).map((m) => m.e);
  } else {
    const Hlive = Array.from({ length: sl.q }, () => Array(sl.q).fill(0));
    for (let m = 0; m < sl.q; m += 1) {
      Hlive[m][m] = 2 * t2Ratio * Math.cos(2 * Math.PI * sl.alpha * m + kyPhase);
      if (m < sl.q - 1) { Hlive[m][m + 1] = 1; Hlive[m + 1][m] = 1; }
    }
    Hlive[0][sl.q - 1] = 1;
    Hlive[sl.q - 1][0] = 1;
    liveEigs = jacobiSymmetricEigen(Hlive).map((m) => m.e);
  }

  const ladX = 1152;
  const ladY = 198;
  const ladW = 682;
  const ladH = 374;
  drawRoundRectPath(c, ladX, ladY, ladW, ladH, 10);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.stroke();

  const ladToY = (e) => ladY + ladH * 0.5 - (e / (2 * eLim)) * (ladH * 0.9);
  // Highlight largest topological gap
  if (sl.maxGap.width > 0.02) {
    const gyTop = ladToY(sl.maxGap.hi);
    const gyBot = ladToY(sl.maxGap.lo);
    c.fillStyle = theme.isDark ? 'rgba(52, 211, 153, 0.14)' : 'rgba(11, 99, 67, 0.11)';
    c.fillRect(ladX + 2, gyTop, ladW - 4, Math.max(4, gyBot - gyTop));
    c.font = '700 14px "JetBrains Mono", monospace';
    c.fillStyle = theme.emerald;
    c.textAlign = 'right';
    c.fillText(`ΔE_max = ${sl.maxGap.width.toFixed(3)}  |  C = ${sl.maxGap.chern >= 0 ? '+' : ''}${sl.maxGap.chern}`, ladX + ladW - 14, 0.5 * (gyTop + gyBot));
    c.textAlign = 'left';
  }

  // Draw subbands + live moving eigenvalue dot
  const barW = Math.min(48, (ladW - 120) / sl.q * 0.72);
  for (let i = 0; i < sl.q; i += 1) {
    const [eLo, eHi] = sl.bands[i];
    const cxBar = ladX + 64 + ((i + 0.5) / sl.q) * (ladW - 128);
    const yTop = ladToY(eHi);
    const yBot = ladToY(eLo);
    const bh = Math.max(5, yBot - yTop);
    drawRoundRectPath(c, cxBar - barW * 0.5, yTop, barW, bh, 4);
    c.fillStyle = theme.isDark ? 'rgba(56, 189, 248, 0.45)' : 'rgba(15, 76, 129, 0.42)';
    c.fill();
    c.strokeStyle = theme.cyan;
    c.lineWidth = 1.8;
    c.stroke();

    // Moving k_y eigenvalue marker
    const ey = ladToY(liveEigs[i]);
    drawGlowDot(c, cxBar, ey, 6, theme.amber, theme.isDark);
  }

  // Subband Y ticks
  c.font = '500 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  [-4, -2, 0, 2, 4].forEach((ev) => {
    if (Math.abs(ev) <= eLim + 0.05) c.fillText(String(ev), ladX - 10, ladToY(ev));
  });
  c.textAlign = 'left';
  c.font = '500 14px "JetBrains Mono", monospace';
  c.fillText(`Live Harper eigenvalues at k_x = 0, k_y = ${kyPhase.toFixed(2)} rad`, ladX + 12, ladY + ladH + 18);

  // RIGHT-BOTTOM CARD: TKNN Diophantine Chern Readout
  drawCardPanel(
    c,
    theme,
    1076,
    638,
    796,
    368,
    'TKNN Quantized Hall Gaps (r = q·s + p·C)',
    'σ_xy = C · e²/h',
    theme.emerald
  );

  const sortedGaps = [...sl.gaps].sort((a, b) => b.width - a.width).slice(0, 4);
  if (!sortedGaps.length) {
    c.font = '600 18px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.fillText('Single gapless band — raise q to open Hall gaps.', 1110, 742);
  } else {
    sortedGaps.forEach((g, idx) => {
      const gx = 1106 + (idx % 2) * 378;
      const gy = 730 + Math.floor(idx / 2) * 124;
      drawRoundRectPath(c, gx, gy, 358, 106, 12);
      c.fillStyle = theme.cardWell;
      c.fill();
      c.strokeStyle = idx === 0 ? theme.emerald : theme.border;
      c.lineWidth = idx === 0 ? 2 : 1.4;
      c.stroke();

      c.font = '600 14px "JetBrains Mono", monospace';
      c.fillStyle = theme.muted;
      c.fillText(`Gap r = ${g.r} / ${sl.q}`, gx + 18, gy + 28);
      c.fillStyle = idx === 0 ? theme.emerald : theme.cyanSoft;
      c.font = '700 26px "JetBrains Mono", monospace';
      c.fillText(`C = ${g.chern >= 0 ? '+' : ''}${g.chern}`, gx + 18, gy + 66);

      c.textAlign = 'right';
      c.font = '600 14px "JetBrains Mono", monospace';
      c.fillStyle = theme.text;
      c.fillText(`ΔE = ${g.width.toFixed(3)}`, gx + 340, gy + 36);
      c.fillStyle = theme.muted;
      c.fillText(`[${g.lo.toFixed(2)}, ${g.hi.toFixed(2)}]`, gx + 340, gy + 70);
      c.textAlign = 'left';
    });
  }
}

// ---------------------------------------------------------------------------
// Model 8: Elliptic Curve Cryptography (y² = x³ + ax + b & Scalar Mult kP)
// ---------------------------------------------------------------------------
function eccEvalRhs(x, a, b) {
  return x * x * x + a * x + b;
}

function eccFindValidX(xStart, a, b) {
  if (eccEvalRhs(xStart, a, b) >= 0.02) return xStart;
  // Search slightly right for nearest valid real point on curve
  let bestX = xStart;
  let bestDist = Infinity;
  for (let i = 0; i <= 200; i += 1) {
    const xv = -3.0 + (i / 200) * 6.5;
    if (eccEvalRhs(xv, a, b) >= 0.02) {
      const d = Math.abs(xv - xStart);
      if (d < bestDist) { bestDist = d; bestX = xv; }
    }
  }
  return bestX;
}

function eccAddPoints(P, Q, a) {
  if (!P) return { pt: Q, slope: null, isDouble: false, atInfinity: !Q };
  if (!Q) return { pt: P, slope: null, isDouble: false, atInfinity: !P };
  const dx = Q.x - P.x;
  const dy = Q.y - P.y;
  let lambda;
  let isDouble = false;
  if (Math.abs(dx) < 1e-7) {
    if (Math.abs(dy) > 1e-6 || Math.abs(P.y) < 1e-6) {
      return { pt: null, slope: Infinity, isDouble: Math.abs(dy) < 1e-6, atInfinity: true };
    }
    isDouble = true;
    lambda = (3 * P.x * P.x + a) / (2 * P.y);
  } else {
    lambda = dy / dx;
  }
  const xR = lambda * lambda - P.x - Q.x;
  const yRefl = lambda * (P.x - xR) - P.y; // R = (xR, yRefl) after reflection across x-axis
  return {
    pt: { x: xR, y: yRefl },
    negR: { x: xR, y: -yRefl },
    slope: lambda,
    isDouble,
    atInfinity: false
  };
}

function computeEccQuantities() {
  const { a, b, xP, k } = state.ecc;
  const disc = -16 * (4 * a * a * a + 27 * b * b);
  const effXP = eccFindValidX(xP, a, b);
  const yP = Math.sqrt(Math.max(0, eccEvalRhs(effXP, a, b)));
  const P = { x: effXP, y: yP };
  const steps = [{ n: 1, pt: P, prev: null, negR: null, slope: null, isDouble: false, atInfinity: false }];
  let cur = P;
  for (let n = 2; n <= Math.max(1, Math.min(6, Math.round(k))); n += 1) {
    const res = eccAddPoints(cur, P, a);
    steps.push({ n, pt: res.pt, prev: cur, negR: res.negR, slope: res.slope, isDouble: res.isDouble, atInfinity: res.atInfinity });
    cur = res.pt;
  }
  const kInt = Math.max(1, Math.min(6, Math.round(k)));
  return { a, b, disc, singular: Math.abs(disc) < 1.2, P, k: kInt, kP: cur, steps };
}

function computeToyFpPoints(a, b, modP = 23) {
  const ai = ((Math.round(a) % modP) + modP) % modP;
  const bi = ((Math.round(b) % modP) + modP) % modP;
  const pts = [];
  for (let x = 0; x < modP; x += 1) {
    const rhs = (x * x * x + ai * x + bi) % modP;
    for (let y = 0; y < modP; y += 1) {
      if ((y * y) % modP === rhs) pts.push([x, y]);
    }
  }
  return { pts, ai, bi, modP };
}

function renderEcc(c, theme) {
  const q = computeEccQuantities();
  const { a, b, disc, P, steps, k } = q;
  const eqSignA = a === 0 ? '' : (a > 0 ? ` + ${a.toFixed(1)}x` : ` − ${Math.abs(a).toFixed(1)}x`);
  const eqStr = `y² = x³${eqSignA} + ${b.toFixed(1)}`;

  drawStudioChrome(
    c,
    theme,
    MODEL_META.ecc.tag,
    `Δ = ${disc.toFixed(1)}  ·  ${q.singular ? 'NEAR-SINGULAR' : 'NON-SINGULAR'}`,
    `${eqStr}   |   Δ = −16(4a³+27b²)   |   Scalar Mult Q = ${k}P`
  );

  // Determine active geometric construction step (cycles smoothly from step 2..k)
  const stepCount = steps.length;
  const activeIdx = stepCount <= 1 ? 0 : 1 + (Math.floor(state.ecc.animTime * 0.55) % (stepCount - 1));
  const activeStep = steps[activeIdx];
  const fracPhase = stepCount <= 1 ? 1.0 : ((state.ecc.animTime * 0.55) % 1.0);

  // Dynamic plot bounds that nicely frame curve and active chord/tangent
  let maxAbsX = 3.8;
  let maxAbsY = 4.6;
  steps.forEach((s) => {
    if (s.pt && Number.isFinite(s.pt.x) && Number.isFinite(s.pt.y) && Math.abs(s.pt.x) < 12 && Math.abs(s.pt.y) < 12) {
      maxAbsX = Math.max(maxAbsX, Math.abs(s.pt.x) + 1.0);
      maxAbsY = Math.max(maxAbsY, Math.abs(s.pt.y) + 1.0);
    }
  });
  maxAbsX = Math.min(8.0, maxAbsX);
  maxAbsY = Math.min(9.0, maxAbsY);

  // LEFT CARD: Real Elliptic Curve & Animated Chord/Tangent Addition
  drawCardPanel(
    c,
    theme,
    48,
    102,
    992,
    904,
    `Elliptic Curve Group Law:  ${eqStr}`,
    activeStep.n === 1 ? 'Generator P' : `${activeStep.n - 1}P + P = ${activeStep.n}P`,
    theme.cyan
  );

  const cRect = { x: 128, y: 194, w: 866, h: 682 };
  const xTicks = [-6, -4, -2, 0, 2, 4, 6].filter((v) => Math.abs(v) <= maxAbsX + 0.1);
  const yTicks = [-8, -6, -4, -2, 0, 2, 4, 6, 8].filter((v) => Math.abs(v) <= maxAbsY + 0.1);
  const cMap = drawAxesBox(c, theme, cRect, -maxAbsX, maxAbsX, -maxAbsY, maxAbsY, xTicks, yTicks, 'x', 'y');

  c.save();
  c.beginPath();
  c.rect(cRect.x, cRect.y, cRect.w, cRect.h);
  c.clip();

  // Sample real branches of y = ±sqrt(x³ + ax + b) cleanly separating disconnected components
  const samples = 520;
  let upperSeg = [];
  let lowerSeg = [];
  const flushSegs = () => {
    if (upperSeg.length > 1) drawGlowPath(c, upperSeg, theme.cyan, 3.6, theme.isDark);
    if (lowerSeg.length > 1) drawGlowPath(c, lowerSeg, theme.cyan, 3.6, theme.isDark);
    upperSeg = [];
    lowerSeg = [];
  };
  for (let i = 0; i <= samples; i += 1) {
    const xv = -maxAbsX + (2 * maxAbsX * i) / samples;
    const rhs = eccEvalRhs(xv, a, b);
    if (rhs >= 0) {
      const yv = Math.sqrt(rhs);
      upperSeg.push([cMap.toPxX(xv), cMap.toPxY(yv)]);
      lowerSeg.push([cMap.toPxX(xv), cMap.toPxY(-yv)]);
    } else if (upperSeg.length > 0) {
      flushSegs();
    }
  }
  flushSegs();

  // Draw active chord or tangent line + reflection across x-axis
  if (activeStep.prev && activeStep.pt && Number.isFinite(activeStep.slope) && !activeStep.atInfinity) {
    const pA = activeStep.prev;
    const pNegR = activeStep.negR;
    const pR = activeStep.pt;
    const linePts = [
      [cMap.toPxX(-maxAbsX - 1), cMap.toPxY(pA.y + activeStep.slope * (-maxAbsX - 1 - pA.x))],
      [cMap.toPxX(maxAbsX + 1), cMap.toPxY(pA.y + activeStep.slope * (maxAbsX + 1 - pA.x))]
    ];
    drawGlowPath(c, linePts, theme.amberSoft, 2.6, false, true);

    // Animated vertical reflection line from -R to R
    if (fracPhase > 0.35) {
      const tRefl = Math.min(1, (fracPhase - 0.35) / 0.45);
      const yMid = pNegR.y + (pR.y - pNegR.y) * tRefl;
      drawGlowPath(
        c,
        [[cMap.toPxX(pNegR.x), cMap.toPxY(pNegR.y)], [cMap.toPxX(pR.x), cMap.toPxY(yMid)]],
        theme.rose,
        2.6,
        theme.isDark,
        true
      );
      drawGlowDot(c, cMap.toPxX(pNegR.x), cMap.toPxY(pNegR.y), 6.5, theme.rose, false);
      c.font = '700 15px "JetBrains Mono", monospace';
      c.fillStyle = theme.rose;
      c.fillText(`−${activeStep.n}P`, cMap.toPxX(pNegR.x) + 10, cMap.toPxY(pNegR.y) - 6);
    }
  }

  // Plot all computed scalar multiples 1P..kP
  steps.forEach((s) => {
    if (!s.pt) return;
    const px = cMap.toPxX(s.pt.x);
    const py = cMap.toPxY(s.pt.y);
    const isTarget = s.n === k;
    const isCur = s.n === activeStep.n;
    const col = isTarget ? theme.emerald : (isCur ? theme.amber : theme.cyanSoft);
    drawGlowDot(c, px, py, isTarget || isCur ? 9.5 : 7, col, theme.isDark && (isTarget || isCur));
    c.font = '700 15px "JetBrains Mono", monospace';
    c.fillStyle = theme.isDark ? '#f8fafc' : '#0f172a';
    c.fillText(s.n === 1 ? 'P' : `${s.n}P`, px + 12, py - 10);
  });
  c.restore();

  // Status banner inside left plot
  const modeStr = activeStep.n === 1
    ? `Generator P = (${P.x.toFixed(2)}, ${P.y.toFixed(2)})`
    : (activeStep.atInfinity
      ? `${activeStep.n - 1}P + P = 𝒪 (Point at Infinity)`
      : `${activeStep.isDouble ? 'Tangent Double' : 'Chord Add'}: ${activeStep.n - 1}P + P = ${activeStep.n}P   (λ = ${activeStep.slope.toFixed(2)})`);
  c.font = '600 16px "JetBrains Mono", monospace';
  const stW = c.measureText(modeStr).width + 32;
  drawRoundRectPath(c, cRect.x + 16, cRect.y + 16, stW, 36, 8);
  c.fillStyle = theme.isDark ? 'rgba(8, 14, 31, 0.90)' : 'rgba(255, 255, 255, 0.94)';
  c.fill();
  c.strokeStyle = activeStep.isDouble ? theme.amber : theme.emerald;
  c.lineWidth = 1.6;
  c.stroke();
  c.fillStyle = theme.text;
  c.textBaseline = 'middle';
  c.fillText(modeStr, cRect.x + 32, cRect.y + 34);

  // RIGHT-TOP CARD: Scalar Multiplication Ladder 1P -> kP
  drawCardPanel(
    c,
    theme,
    1068,
    102,
    804,
    460,
    `Scalar Multiplication Ladder (1P → ${k}P)`,
    `Δ = ${disc.toFixed(2)}`,
    theme.amber
  );

  steps.forEach((s, idx) => {
    const ry = 188 + idx * 58;
    const isAct = idx === activeIdx;
    const isFinal = s.n === k;
    drawRoundRectPath(c, 1098, ry, 744, 48, 8);
    c.fillStyle = isAct
      ? (theme.isDark ? 'rgba(245, 158, 11, 0.16)' : 'rgba(180, 83, 9, 0.10)')
      : theme.cardWell;
    c.fill();
    c.strokeStyle = isFinal ? theme.emerald : (isAct ? theme.amber : theme.border);
    c.lineWidth = isFinal || isAct ? 1.8 : 1.1;
    c.stroke();

    c.font = '700 17px "JetBrains Mono", monospace';
    c.fillStyle = isFinal ? theme.emerald : (isAct ? theme.amberSoft : theme.cyanSoft);
    c.textBaseline = 'middle';
    c.fillText(s.n === 1 ? '1P (Gen)' : `${s.n}P`, 1118, ry + 24);

    c.font = '500 16px "JetBrains Mono", monospace';
    c.fillStyle = theme.text;
    const coordStr = s.pt
      ? `(${s.pt.x.toFixed(3)}, ${s.pt.y.toFixed(3)})`
      : '𝒪 (Point at Infinity)';
    c.fillText(coordStr, 1244, ry + 24);

    c.textAlign = 'right';
    c.fillStyle = theme.muted;
    c.font = '500 14px "JetBrains Mono", monospace';
    const opStr = s.n === 1
      ? 'Base point'
      : (s.isDouble ? `Tangent λ = ${Number.isFinite(s.slope) ? s.slope.toFixed(2) : '∞'}` : `Chord λ = ${Number.isFinite(s.slope) ? s.slope.toFixed(2) : '∞'}`);
    c.fillText(opStr, 1824, ry + 24);
    c.textAlign = 'left';
  });

  // RIGHT-BOTTOM CARD: ECDLP Trapdoor & Toy Finite Field F_23 Scatter
  drawCardPanel(
    c,
    theme,
    1068,
    586,
    804,
    420,
    'ECDLP Trapdoor & Finite-Field F₂₃ Geometry',
    `Q = ${k}P  (${k.toString(2)}₂)`,
    theme.emerald
  );

  // Left sub-box: Toy F_23 scatter plot
  const fp = computeToyFpPoints(a, b, 23);
  const fBox = { x: 1102, y: 672, w: 300, h: 300 };
  drawRoundRectPath(c, fBox.x, fBox.y, fBox.w, fBox.h, 8);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.stroke();

  fp.pts.forEach(([fx, fy]) => {
    const px = fBox.x + 18 + (fx / 22) * (fBox.w - 36);
    const py = fBox.y + fBox.h - 18 - (fy / 22) * (fBox.h - 36);
    c.fillStyle = theme.cyan;
    c.beginPath();
    c.arc(px, py, 3.8, 0, Math.PI * 2);
    c.fill();
  });
  c.font = '600 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.fillText(`F₂₃: y²≡x³+${fp.ai}x+${fp.bi} (${fp.pts.length} pts)`, fBox.x + 12, fBox.y + fBox.h + 18);

  // Right sub-box: Forward vs Reverse hardness summary
  const tx = 1430;
  c.textBaseline = 'top';
  c.font = '700 18px Inter, sans-serif';
  c.fillStyle = theme.emerald;
  c.fillText('Forward: Compute Q = kP (EASY)', tx, 682);
  c.font = '500 15px "JetBrains Mono", monospace';
  c.fillStyle = theme.text;
  c.fillText(`Double-and-Add: k = ${k} = (${k.toString(2)})₂`, tx, 712);
  c.fillStyle = theme.muted;
  c.fillText(`Cost: O(log₂ k) ≈ ${Math.max(1, k.toString(2).length)} steps`, tx, 738);
  c.fillText(`256-bit key: ≤ 512 group ops (~µs)`, tx, 764);

  c.strokeStyle = theme.border;
  c.beginPath();
  c.moveTo(tx, 804);
  c.lineTo(1840, 804);
  c.stroke();

  c.font = '700 18px Inter, sans-serif';
  c.fillStyle = theme.rose;
  c.fillText('Reverse: Find k from P, Q (HARD)', tx, 822);
  c.font = '500 15px "JetBrains Mono", monospace';
  c.fillStyle = theme.text;
  c.fillText('Pollard-rho ECDLP: O(√p)', tx, 852);
  c.fillStyle = theme.muted;
  c.fillText('Over F₂₅₆ (secp256k1): ~2¹²⁸ ops', tx, 878);
  c.fillText('Why F_p scatter kills real-line order:', tx, 910);
  c.fillStyle = theme.amberSoft;
  c.fillText('mod p wraps smoothly → pseudo-random', tx, 934);
}

// ---------------------------------------------------------------------------
// Model 9: Mohr's Circle & Euler Column Buckling
// ---------------------------------------------------------------------------
function computeMohrQuantities() {
  const { sigmaX, sigmaY, tauXY, thetaDeg, loadRatio, slenderness } = state.mohr;
  const sigmaAvg = 0.5 * (sigmaX + sigmaY);
  const diffHalf = 0.5 * (sigmaX - sigmaY);
  const R = Math.sqrt(diffHalf * diffHalf + tauXY * tauXY);
  const sigma1 = sigmaAvg + R;
  const sigma2 = sigmaAvg - R;
  const tauMax = R;
  const twoThetaPRad = Math.atan2(2 * tauXY, sigmaX - sigmaY);
  const twoThetaPDeg = (twoThetaPRad * 180) / Math.PI;
  const thetaPDeg = twoThetaPDeg * 0.5;

  const twoTheta = (2 * thetaDeg * Math.PI) / 180;
  const c2 = Math.cos(twoTheta);
  const s2 = Math.sin(twoTheta);
  const sigmaXp = sigmaAvg + diffHalf * c2 + tauXY * s2;
  const sigmaYp = sigmaAvg - diffHalf * c2 - tauXY * s2;
  const tauXpYp = -diffHalf * s2 + tauXY * c2;

  // Euler pinned-pinned column (structural steel E = 200 GPa, A = 1000 mm^2 -> P_cr [kN] = sigma_cr [MPa])
  const E_GPa = 200.0;
  const sigmaYield = 250.0;
  const sigmaCr = (Math.PI * Math.PI * E_GPa * 1000.0) / (slenderness * slenderness);
  const pCrKN = sigmaCr; // for A = 1.0e-3 m^2 = 1000 mm^2
  const pAppliedKN = pCrKN * loadRatio;
  const status = loadRatio >= 1.0 ? 'BUCKLED' : (loadRatio >= 0.85 ? 'CRITICAL' : 'STABLE');
  const regime = sigmaCr > sigmaYield ? 'Inelastic (Short)' : 'Elastic Euler';

  return {
    sigmaX,
    sigmaY,
    tauXY,
    thetaDeg,
    loadRatio,
    slenderness,
    sigmaAvg,
    R,
    sigma1,
    sigma2,
    tauMax,
    twoThetaPRad,
    twoThetaPDeg,
    thetaPDeg,
    sigmaXp,
    sigmaYp,
    tauXpYp,
    E_GPa,
    sigmaYield,
    sigmaCr,
    pCrKN,
    pAppliedKN,
    status,
    regime
  };
}

function drawCanvasArrow(c, x1, y1, x2, y2, color, width = 2.6, headLen = 10) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1.5) return;
  const ux = dx / len;
  const uy = dy / len;
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2 - ux * headLen * 0.65, y2 - uy * headLen * 0.65);
  c.stroke();

  c.beginPath();
  c.moveTo(x2, y2);
  c.lineTo(x2 - ux * headLen - uy * headLen * 0.48, y2 - uy * headLen + ux * headLen * 0.48);
  c.lineTo(x2 - ux * headLen + uy * headLen * 0.48, y2 - uy * headLen - ux * headLen * 0.48);
  c.closePath();
  c.fill();
  c.restore();
}

function renderMohr(c, theme) {
  const q = computeMohrQuantities();
  const phase = state.mohr.phase;
  const statusColor = q.status === 'BUCKLED' ? theme.rose : (q.status === 'CRITICAL' ? theme.amber : theme.emerald);

  drawStudioChrome(
    c,
    theme,
    MODEL_META.mohr.tag,
    `σ₁ = ${q.sigma1.toFixed(1)} MPa  ·  ${q.status} (${(q.loadRatio * 100).toFixed(0)}% P_cr)`,
    `σ_avg = ${q.sigmaAvg.toFixed(1)} MPa   |   τ_max = ${q.tauMax.toFixed(1)} MPa   |   2θ_p = ${q.twoThetaPDeg.toFixed(1)}°   |   Euler P_cr = π²EI/(KL)² = ${q.pCrKN.toFixed(1)} kN`
  );

  // LEFT CARD: Mohr's Circle (equal aspect ratio, +tau downward so CCW 2θ matches element)
  drawCardPanel(
    c,
    theme,
    48,
    102,
    980,
    904,
    "Mohr's Circle of Plane Stress  (σ–τ Plane)",
    `θ = ${q.thetaDeg.toFixed(0)}°  (2θ = ${(q.thetaDeg * 2).toFixed(0)}° CCW)`,
    theme.cyan
  );

  const mcRect = { x: 142, y: 194, w: 840, h: 684 };
  const maxAbsStress = Math.max(85, Math.abs(q.sigma1) + 20, Math.abs(q.sigma2) + 20, q.tauMax + 25);
  const scale = Math.min((mcRect.w * 0.44) / Math.max(1, maxAbsStress - Math.abs(q.sigmaAvg) * 0.0), (mcRect.h * 0.44) / Math.max(40, q.tauMax + 15));
  const halfSpanX = (mcRect.w * 0.5) / Math.min(scale, (mcRect.w * 0.44) / maxAbsStress);
  const effScale = Math.min((mcRect.w * 0.42) / maxAbsStress, (mcRect.h * 0.42) / maxAbsStress);
  const cx = mcRect.x + mcRect.w * 0.5;
  const cy = mcRect.y + mcRect.h * 0.5;
  const toX = (s) => cx + s * effScale;
  const toY = (t) => cy + t * effScale; // +tau downward!

  c.save();
  drawRoundRectPath(c, mcRect.x, mcRect.y, mcRect.w, mcRect.h, 8);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.clip();

  // Subtle compression/tension background wash
  c.fillStyle = theme.isDark ? 'rgba(244, 63, 94, 0.05)' : 'rgba(185, 28, 28, 0.04)';
  c.fillRect(mcRect.x, mcRect.y, cx - mcRect.x, mcRect.h);
  c.fillStyle = theme.isDark ? 'rgba(56, 189, 248, 0.05)' : 'rgba(15, 76, 129, 0.04)';
  c.fillRect(cx, mcRect.y, mcRect.x + mcRect.w - cx, mcRect.h);

  // Adaptive gridlines
  const tickStep = maxAbsStress > 160 ? 50 : (maxAbsStress > 95 ? 40 : 25);
  c.strokeStyle = theme.isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.16)';
  c.lineWidth = 1;
  for (let v = -Math.ceil(halfSpanX / tickStep) * tickStep - 100; v <= 300; v += tickStep) {
    const px = toX(v);
    if (px >= mcRect.x && px <= mcRect.x + mcRect.w) {
      c.beginPath();
      c.moveTo(px, mcRect.y);
      c.lineTo(px, mcRect.y + mcRect.h);
      c.stroke();
    }
    const py = toY(v);
    if (py >= mcRect.y && py <= mcRect.y + mcRect.h) {
      c.beginPath();
      c.moveTo(mcRect.x, py);
      c.lineTo(mcRect.x + mcRect.w, py);
      c.stroke();
    }
  }

  // Primary axes σ and τ (+τ down)
  c.strokeStyle = theme.axis;
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(mcRect.x, cy);
  c.lineTo(mcRect.x + mcRect.w, cy);
  c.moveTo(cx, mcRect.y);
  c.lineTo(cx, mcRect.y + mcRect.h);
  c.stroke();

  // Circle fill & glowing rim
  const cX = toX(q.sigmaAvg);
  const cY = toY(0);
  const rPx = q.R * effScale;

  if (rPx > 1) {
    c.save();
    c.fillStyle = theme.isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(15, 76, 129, 0.06)';
    c.beginPath();
    c.arc(cX, cY, rPx, 0, Math.PI * 2);
    c.fill();

    if (theme.isDark) {
      c.strokeStyle = theme.cyan;
      c.globalAlpha = 0.24;
      c.lineWidth = 10;
      c.shadowColor = theme.cyan;
      c.shadowBlur = 16;
      c.beginPath();
      c.arc(cX, cY, rPx, 0, Math.PI * 2);
      c.stroke();
      c.globalAlpha = 1;
      c.shadowBlur = 0;
    }
    c.strokeStyle = theme.cyan;
    c.lineWidth = 3.2;
    c.beginPath();
    c.arc(cX, cY, rPx, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  // Reference angle arc from A (θ=0) to A' (θ)
  const phiA = Math.atan2(q.tauXY, q.sigmaX - q.sigmaAvg); // in screen coords (+y down)
  const twoThetaRad = (2 * q.thetaDeg * Math.PI) / 180;
  if (rPx > 24 && Math.abs(q.thetaDeg) > 0.5) {
    const arcR = Math.min(rPx * 0.44, 72);
    c.save();
    c.strokeStyle = theme.amberSoft;
    c.lineWidth = 2.6;
    c.beginPath();
    c.arc(cX, cY, arcR, phiA, phiA - twoThetaRad, twoThetaRad > 0);
    c.stroke();
    const midPhi = phiA - twoThetaRad * 0.5;
    c.font = '700 15px "JetBrains Mono", monospace';
    c.fillStyle = theme.amberSoft;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(`2θ`, cX + Math.cos(midPhi) * (arcR + 18), cY + Math.sin(midPhi) * (arcR + 18));
    c.restore();
  }

  // Reference diameter A–B (θ = 0°, dashed)
  const ax = toX(q.sigmaX);
  const ay = toY(q.tauXY);
  const bx = toX(q.sigmaY);
  const by = toY(-q.tauXY);
  drawGlowPath(c, [[ax, ay], [bx, by]], theme.muted, 2.0, false, true);

  // Active rotated diameter A'–B' (θ, glowing amber/emerald)
  const apx = toX(q.sigmaXp);
  const apy = toY(q.tauXpYp);
  const bpx = toX(q.sigmaYp);
  const bpy = toY(-q.tauXpYp);
  drawGlowPath(c, [[apx, apy], [bpx, bpy]], theme.amber, 3.2, theme.isDark);

  // Key dots: Center, σ1, σ2, τ_max, A, A', B'
  drawGlowDot(c, cX, cY, 5.5, theme.cyanSoft, false);
  drawGlowDot(c, toX(q.sigma1), cY, 7.5, theme.emerald, theme.isDark);
  drawGlowDot(c, toX(q.sigma2), cY, 7.5, theme.rose, theme.isDark);
  drawGlowDot(c, cX, toY(q.tauMax), 6.0, theme.cyan, false);
  drawGlowDot(c, cX, toY(-q.tauMax), 6.0, theme.cyan, false);
  drawGlowDot(c, ax, ay, 6.5, theme.muted, false);
  drawGlowDot(c, bx, by, 6.0, theme.muted, false);
  drawGlowDot(c, apx, apy, 9.0, theme.amber, theme.isDark);
  drawGlowDot(c, bpx, bpy, 7.5, theme.amberSoft, theme.isDark);

  // Crisp point labels
  c.font = '700 15px "JetBrains Mono", monospace';
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  c.fillStyle = theme.emerald;
  c.fillText(`σ₁=${q.sigma1.toFixed(1)}`, toX(q.sigma1) + 12, cY - 22);
  c.textAlign = 'right';
  c.fillStyle = theme.rose;
  c.fillText(`σ₂=${q.sigma2.toFixed(1)}`, toX(q.sigma2) - 12, cY - 22);
  c.textAlign = 'center';
  c.fillStyle = theme.cyanSoft;
  c.fillText(`C(${q.sigmaAvg.toFixed(0)}, 0)`, cX, cY + 24);
  c.fillText(`+τ_max = ${q.tauMax.toFixed(1)}`, cX, Math.min(mcRect.y + mcRect.h - 20, toY(q.tauMax) + 22));
  c.fillText(`−τ_max = −${q.tauMax.toFixed(1)}`, cX, Math.max(mcRect.y + 20, toY(-q.tauMax) - 22));

  // Label A and A'
  c.textAlign = q.sigmaX >= q.sigmaAvg ? 'left' : 'right';
  c.fillStyle = theme.muted;
  c.fillText(`A (${q.sigmaX.toFixed(0)}, ${q.tauXY.toFixed(0)})`, ax + (q.sigmaX >= q.sigmaAvg ? 12 : -12), ay + 16);
  c.textAlign = q.sigmaXp >= q.sigmaAvg ? 'left' : 'right';
  c.fillStyle = theme.amberSoft;
  c.fillText(`A' (${q.sigmaXp.toFixed(1)}, ${q.tauXpYp.toFixed(1)})`, apx + (q.sigmaXp >= q.sigmaAvg ? 14 : -14), apy - 16);

  // Small axis titles inside plot
  c.font = '600 15px Inter, sans-serif';
  c.fillStyle = theme.muted;
  c.textAlign = 'left';
  c.fillText('COMPRESSION (−σ)', mcRect.x + 14, mcRect.y + 22);
  c.textAlign = 'right';
  c.fillText('TENSION (+σ)', mcRect.x + mcRect.w - 14, mcRect.y + 22);
  c.fillText('+σ (MPa) →', mcRect.x + mcRect.w - 14, cy - 16);
  c.textAlign = 'left';
  c.fillText('↓ +τ (CW shear)', cx + 10, mcRect.y + mcRect.h - 20);
  c.fillText('↑ −τ (CCW shear)', cx + 10, mcRect.y + 42);
  c.restore();

  // Stroke outer border of Mohr plot
  c.strokeStyle = theme.border;
  c.lineWidth = 1.6;
  drawRoundRectPath(c, mcRect.x, mcRect.y, mcRect.w, mcRect.h, 8);
  c.stroke();

  // Bottom status pill inside Left Card
  const nearPrincipal = Math.abs(q.tauXpYp) < 1.5;
  const pillMsg = nearPrincipal
    ? `PRINCIPAL PLANE ALIGNED  ·  τ_x'y' ≈ 0  (σ₁ = ${q.sigma1.toFixed(1)}, σ₂ = ${q.sigma2.toFixed(1)} MPa)`
    : `Plane Rotated θ = ${q.thetaDeg.toFixed(0)}°  ·  Principal Angle θ_p = ${q.thetaPDeg.toFixed(1)}°  (2θ_p = ${q.twoThetaPDeg.toFixed(1)}°)`;
  c.font = '600 16px "JetBrains Mono", monospace';
  const pw = c.measureText(pillMsg).width + 32;
  drawRoundRectPath(c, mcRect.x, 902, Math.min(mcRect.w, pw), 38, 8);
  c.fillStyle = theme.isDark ? 'rgba(8, 14, 31, 0.88)' : 'rgba(255, 255, 255, 0.94)';
  c.fill();
  c.strokeStyle = nearPrincipal ? theme.emerald : theme.amber;
  c.lineWidth = 1.5;
  c.stroke();
  c.fillStyle = theme.text;
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  c.fillText(pillMsg, mcRect.x + 16, 921);

  // Legend row
  c.font = '600 15px Inter, sans-serif';
  let lx = mcRect.x;
  const leg = [
    { col: theme.emerald, lbl: 'σ₁ (Max Principal)' },
    { col: theme.rose, lbl: 'σ₂ (Min Principal)' },
    { col: theme.amber, lbl: "A'–B' Rotated (θ)" },
    { col: theme.muted, lbl: 'A–B Ref (θ=0°)' }
  ];
  for (const item of leg) {
    c.fillStyle = item.col;
    c.fillRect(lx, 964, 20, 5);
    c.fillStyle = theme.muted;
    c.fillText(item.lbl, lx + 28, 966);
    lx += c.measureText(item.lbl).width + 58;
  }

  // TOP-RIGHT CARD: Rotated 2D Stress Element & Principal Stress Readout
  drawCardPanel(
    c,
    theme,
    1056,
    102,
    816,
    438,
    'Rotated 2D Stress Element & Invariants',
    `R = τ_max = ${q.tauMax.toFixed(1)} MPa`,
    theme.amber
  );

  // Stress element graphic (left sub-region)
  const elCx = 1264;
  const elCy = 352;
  const boxHalf = 62;
  const rotRad = (-q.thetaDeg * Math.PI) / 180; // CCW visual rotation on screen

  // Reference ghost square (θ = 0°)
  c.save();
  c.translate(elCx, elCy);
  c.strokeStyle = theme.isDark ? 'rgba(148,163,184,0.3)' : 'rgba(100,116,139,0.35)';
  c.setLineDash([6, 6]);
  c.lineWidth = 1.6;
  c.strokeRect(-boxHalf, -boxHalf, boxHalf * 2, boxHalf * 2);
  c.setLineDash([]);

  // Rotated square element
  c.rotate(rotRad);
  drawRoundRectPath(c, -boxHalf, -boxHalf, boxHalf * 2, boxHalf * 2, 4);
  c.fillStyle = theme.isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(15, 76, 129, 0.10)';
  c.fill();
  c.strokeStyle = theme.cyan;
  c.lineWidth = 2.6;
  c.stroke();

  // Normal stress arrows σ_x' (on ±x faces)
  const normScale = 0.36;
  const sxLen = Math.min(62, Math.max(18, Math.abs(q.sigmaXp) * normScale));
  const sxCol = q.sigmaXp >= 0 ? theme.emerald : theme.rose;
  if (Math.abs(q.sigmaXp) > 0.8) {
    if (q.sigmaXp > 0) {
      drawCanvasArrow(c, boxHalf + 4, 0, boxHalf + 4 + sxLen, 0, sxCol, 3.0, 10);
      drawCanvasArrow(c, -boxHalf - 4, 0, -boxHalf - 4 - sxLen, 0, sxCol, 3.0, 10);
    } else {
      drawCanvasArrow(c, boxHalf + 4 + sxLen, 0, boxHalf + 4, 0, sxCol, 3.0, 10);
      drawCanvasArrow(c, -boxHalf - 4 - sxLen, 0, -boxHalf - 4, 0, sxCol, 3.0, 10);
    }
  }

  // Normal stress arrows σ_y' (on ±y faces)
  const syLen = Math.min(62, Math.max(18, Math.abs(q.sigmaYp) * normScale));
  const syCol = q.sigmaYp >= 0 ? theme.emerald : theme.rose;
  if (Math.abs(q.sigmaYp) > 0.8) {
    if (q.sigmaYp > 0) {
      drawCanvasArrow(c, 0, -boxHalf - 4, 0, -boxHalf - 4 - syLen, syCol, 3.0, 10);
      drawCanvasArrow(c, 0, boxHalf + 4, 0, boxHalf + 4 + syLen, syCol, 3.0, 10);
    } else {
      drawCanvasArrow(c, 0, -boxHalf - 4 - syLen, 0, -boxHalf - 4, syCol, 3.0, 10);
      drawCanvasArrow(c, 0, boxHalf + 4 + syLen, 0, boxHalf + 4, syCol, 3.0, 10);
    }
  }

  // Shear arrows τ_x'y' along all 4 edges
  const tLen = Math.min(44, Math.max(14, Math.abs(q.tauXpYp) * 0.42));
  if (Math.abs(q.tauXpYp) > 0.8) {
    const dir = q.tauXpYp > 0 ? 1 : -1;
    const off = boxHalf + 11;
    // +x face
    drawCanvasArrow(c, off, dir * tLen * 0.5, off, -dir * tLen * 0.5, theme.amber, 2.4, 8);
    // -x face
    drawCanvasArrow(c, -off, -dir * tLen * 0.5, -off, dir * tLen * 0.5, theme.amber, 2.4, 8);
    // -y (top) face
    drawCanvasArrow(c, -dir * tLen * 0.5, -off, dir * tLen * 0.5, -off, theme.amber, 2.4, 8);
    // +y (bottom) face
    drawCanvasArrow(c, dir * tLen * 0.5, off, -dir * tLen * 0.5, off, theme.amber, 2.4, 8);
  }

  // Element interior label
  c.font = '700 15px "JetBrains Mono", monospace';
  c.fillStyle = theme.text;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(`θ=${q.thetaDeg.toFixed(0)}°`, 0, 0);
  c.restore();

  // Readout caption beneath element
  c.font = '600 14px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.fillText('Dashed: θ = 0° ref  ·  Solid: rotated frame', elCx, 504);

  // Right sub-region: crisp stress invariant table
  const tx = 1480;
  const rows = [
    ["σ₁ (Max Principal)", `${q.sigma1.toFixed(2)} MPa`, theme.emerald],
    ["σ₂ (Min Principal)", `${q.sigma2.toFixed(2)} MPa`, theme.rose],
    ["τ_max (In-Plane)", `${q.tauMax.toFixed(2)} MPa`, theme.cyanSoft],
    ["2θ_p (Principal)", `${q.twoThetaPDeg.toFixed(1)}°`, theme.amberSoft],
    ["σ_x' (Rotated)", `${q.sigmaXp.toFixed(2)} MPa`, theme.text],
    ["σ_y' (Rotated)", `${q.sigmaYp.toFixed(2)} MPa`, theme.text],
    ["τ_x'y' (Shear)", `${q.tauXpYp.toFixed(2)} MPa`, theme.amber]
  ];
  rows.forEach(([lbl, val, col], i) => {
    const ry = 194 + i * 44;
    drawRoundRectPath(c, tx, ry, 360, 36, 6);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.lineWidth = 1;
    c.stroke();

    c.font = '600 14px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, tx + 12, ry + 18);

    c.font = '700 15px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.textAlign = 'right';
    c.fillText(val, tx + 348, ry + 18);
  });

  // BOTTOM-RIGHT CARD: Euler Column Buckling Mode Shape & Critical Stress Curve
  drawCardPanel(
    c,
    theme,
    1056,
    562,
    816,
    444,
    'Euler Column Buckling  (Pinned–Pinned, K = 1)',
    `P/P_cr = ${q.loadRatio.toFixed(2)} · ${q.status}`,
    statusColor
  );

  // Left sub-panel: animated column deflection shape
  const colBox = { x: 1088, y: 650, w: 230, h: 320 };
  drawRoundRectPath(c, colBox.x, colBox.y, colBox.w, colBox.h, 8);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.stroke();

  const colX = colBox.x + colBox.w * 0.5;
  const colTop = colBox.y + 58;
  const colBot = colBox.y + colBox.h - 36;
  const colH = colBot - colTop;

  // Undeflected centerline
  c.strokeStyle = theme.isDark ? 'rgba(148,163,184,0.3)' : 'rgba(100,116,139,0.35)';
  c.setLineDash([5, 5]);
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(colX, colTop);
  c.lineTo(colX, colBot);
  c.stroke();
  c.setLineDash([]);

  // Deflection amplitude (Southwell amplification -> buckled mode sway)
  const sway = q.loadRatio >= 1.0
    ? (36 + 38 * Math.min(1, q.loadRatio - 0.96)) * Math.sin(phase * 3.1)
    : Math.min(26, 3.2 / Math.max(0.11, 1.0 - q.loadRatio)) * Math.sin(phase * 2.2);

  const colPts = [];
  for (let i = 0; i <= 48; i += 1) {
    const u = i / 48;
    const dx = sway * Math.sin(Math.PI * u);
    colPts.push([colX + dx, colTop + colH * u]);
  }
  drawGlowPath(c, colPts, statusColor, 5.2, theme.isDark);

  // Pin supports
  drawGlowDot(c, colX, colTop, 6, theme.text, false);
  drawGlowDot(c, colX, colBot, 6, theme.text, false);
  c.beginPath();
  c.moveTo(colX - 18, colBot + 16);
  c.lineTo(colX, colBot + 2);
  c.lineTo(colX + 18, colBot + 16);
  c.closePath();
  c.fillStyle = theme.axis;
  c.fill();

  // Applied compressive load arrow P at top
  drawCanvasArrow(c, colX, colTop - 44, colX, colTop - 8, statusColor, 3.4, 11);
  c.font = '700 14px "JetBrains Mono", monospace';
  c.fillStyle = statusColor;
  c.textAlign = 'left';
  c.fillText(`P=${q.pAppliedKN.toFixed(0)}kN`, colX + 14, colTop - 32);

  c.font = '700 13px "JetBrains Mono", monospace';
  c.textAlign = 'center';
  c.fillStyle = statusColor;
  c.fillText(q.status, colX, colBot + 26);

  // Right sub-panel: Euler curve σ_cr vs KL/r
  const eRect = { x: 1388, y: 656, w: 446, h: 254 };
  const eMap = drawAxesBox(
    c,
    theme,
    eRect,
    30,
    210,
    0,
    300,
    [40, 80, 120, 160, 200],
    [0, 100, 200, 300],
    'Slenderness Ratio  KL / r',
    'σ_cr (MPa)'
  );

  c.save();
  c.beginPath();
  c.rect(eRect.x, eRect.y, eRect.w, eRect.h);
  c.clip();

  // Yield cap line (250 MPa steel)
  const pyYield = eMap.toPxY(q.sigmaYield);
  c.strokeStyle = theme.amber;
  c.setLineDash([7, 5]);
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(eRect.x, pyYield);
  c.lineTo(eRect.x + eRect.w, pyYield);
  c.stroke();
  c.setLineDash([]);

  // Euler hyperbola σ_cr = π² E / (KL/r)²
  const ePts = [];
  for (let lam = 35; lam <= 210; lam += 2) {
    const sCr = (Math.PI * Math.PI * 200000.0) / (lam * lam);
    ePts.push([eMap.toPxX(lam), eMap.toPxY(Math.min(340, sCr))]);
  }
  drawGlowPath(c, ePts, theme.cyan, 3.2, theme.isDark);

  // Operating point (slenderness, applied stress)
  const sApplied = Math.min(295, q.pAppliedKN);
  const sCrPlot = Math.min(295, q.sigmaCr);
  drawGlowPath(c, [[eMap.toPxX(q.slenderness), eMap.toPxY(0)], [eMap.toPxX(q.slenderness), eMap.toPxY(sCrPlot)]], theme.muted, 1.5, false, true);
  drawGlowDot(c, eMap.toPxX(q.slenderness), eMap.toPxY(sCrPlot), 6.5, theme.cyanSoft, false);
  drawGlowDot(c, eMap.toPxX(q.slenderness), eMap.toPxY(sApplied), 8.5, statusColor, theme.isDark);

  c.font = '600 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.amberSoft;
  c.textAlign = 'right';
  c.fillText('σ_y ≈ 250 MPa (Yield)', eRect.x + eRect.w - 10, pyYield - 12);
  c.restore();

  // Compact Euler footer pill inside bottom-right card
  c.font = '600 14px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'left';
  c.fillText(`E = 200 GPa · A = 10 cm²  |  P_cr = ${q.pCrKN.toFixed(1)} kN  ·  ${q.regime}`, 1388, 968);
}

// ---------------------------------------------------------------------------
// Model 10: Neural Saddle Point Escape (SGD vs. Heavy-Ball Momentum)
// ---------------------------------------------------------------------------
function saddleF(x, y) {
  return x * x - y * y + 0.15 * (x * x * x * x + y * y * y * y);
}

function saddleGrad(x, y) {
  return [2 * x + 0.6 * x * x * x, -2 * y + 0.6 * y * y * y];
}

function computeSaddleTrajectories() {
  const { lr, beta, x0, y0, maxSteps } = state.saddle;
  const key = `${lr.toFixed(3)}|${beta.toFixed(3)}|${x0.toFixed(3)}|${y0.toFixed(4)}|${maxSteps}`;
  if (state.saddle.trajKey === key && state.saddle.trajCache) {
    return state.saddle.trajCache;
  }

  const fMin = -10 / 6; // -1.6667 at (0, ±sqrt(10/3))
  const runOpt = (useMomentum) => {
    const pts = [];
    let x = x0;
    let y = y0;
    let vx = 0;
    let vy = 0;
    let escapeStep = null;
    let diverged = false;
    for (let t = 0; t <= maxSteps; t += 1) {
      const f = saddleF(x, y);
      const [gx, gy] = saddleGrad(x, y);
      const gNorm = Math.hypot(gx, gy);
      pts.push({ t, x, y, f, gNorm });
      if (escapeStep === null && Math.abs(y) >= 1.25 && f < -1.1) escapeStep = t;
      if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 8 || Math.abs(y) > 8) {
        diverged = true;
        break;
      }
      if (useMomentum) {
        vx = beta * vx - lr * gx;
        vy = beta * vy - lr * gy;
        x += vx;
        y += vy;
      } else {
        x -= lr * gx;
        y -= lr * gy;
      }
    }
    return { pts, escapeStep, diverged };
  };

  const sgd = runOpt(false);
  const mom = runOpt(true);
  const res = { key, fMin, sgd, mom };
  state.saddle.trajKey = key;
  state.saddle.trajCache = res;
  return res;
}

function ensureSaddleBgCanvas(theme, plotW, plotH) {
  const bgKey = `${theme.isDark ? 'd' : 'p'}|${plotW}x${plotH}`;
  if (state.saddle.bgCanvas && state.saddle.bgCacheKey === bgKey) {
    return state.saddle.bgCanvas;
  }

  const off = document.createElement('canvas');
  off.width = plotW;
  off.height = plotH;
  const oc = off.getContext('2d');

  // Render crisp contour heatmap at 220x220 then upscale smoothly
  const res = 220;
  const small = document.createElement('canvas');
  small.width = res;
  small.height = res;
  const sc = small.getContext('2d');
  const img = sc.createImageData(res, res);
  const data = img.data;
  const dom = 2.6;
  const fLo = -1.75;
  const fHi = 7.5;

  for (let py = 0; py < res; py += 1) {
    const y = dom - (py / (res - 1)) * (2 * dom);
    for (let px = 0; px < res; px += 1) {
      const x = -dom + (px / (res - 1)) * (2 * dom);
      const val = saddleF(x, y);
      const norm = Math.max(0, Math.min(1, (Math.asinh((val - 0.0) * 0.65) - Math.asinh(fLo * 0.65)) / (Math.asinh(fHi * 0.65) - Math.asinh(fLo * 0.65))));

      // Crisp contour lines every Δf = 0.55 + bold zero separatrix
      const contourFrac = Math.abs(((val % 0.55) + 0.55) % 0.55 - 0.275);
      const isContour = contourFrac < 0.018;
      const isSeparatrix = Math.abs(val) < 0.045;

      let r;
      let g;
      let b;
      if (theme.isDark) {
        // Deep emerald-navy valley -> cobalt -> slate-amber saddle -> crimson ridges
        if (norm < 0.42) {
          const u = norm / 0.42;
          r = 8 + 18 * u;
          g = 52 + 28 * u;
          b = 76 + 52 * u;
        } else if (norm < 0.68) {
          const u = (norm - 0.42) / 0.26;
          r = 26 + 54 * u;
          g = 80 - 20 * u;
          b = 128 - 26 * u;
        } else {
          const u = (norm - 0.68) / 0.32;
          r = 80 + 96 * u;
          g = 60 - 16 * u;
          b = 102 - 42 * u;
        }
        if (isContour) { r += 26; g += 34; b += 42; }
        if (isSeparatrix) { r = 125; g = 211; b = 252; }
      } else {
        // Lecture Paper: soft mint valley -> warm cream -> muted terracotta high walls
        if (norm < 0.42) {
          const u = norm / 0.42;
          r = 200 + 36 * u;
          g = 232 + 12 * u;
          b = 224 + 14 * u;
        } else if (norm < 0.68) {
          const u = (norm - 0.42) / 0.26;
          r = 236 + 12 * u;
          g = 244 - 24 * u;
          b = 238 - 44 * u;
        } else {
          const u = (norm - 0.68) / 0.32;
          r = 248 - 28 * u;
          g = 220 - 66 * u;
          b = 194 - 66 * u;
        }
        if (isContour) { r -= 26; g -= 26; b -= 24; }
        if (isSeparatrix) { r = 15; g = 76; b = 129; }
      }

      const idx = (py * res + px) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(r)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      data[idx + 3] = 255;
    }
  }
  sc.putImageData(img, 0, 0);

  oc.imageSmoothingEnabled = true;
  oc.drawImage(small, 0, 0, plotW, plotH);

  // Subtle vector field arrows
  const toX = (xv) => ((xv + dom) / (2 * dom)) * plotW;
  const toY = (yv) => ((dom - yv) / (2 * dom)) * plotH;
  oc.strokeStyle = theme.isDark ? 'rgba(226, 232, 240, 0.20)' : 'rgba(30, 41, 59, 0.18)';
  oc.lineWidth = 1.1;
  for (let gx = -2.2; gx <= 2.21; gx += 0.55) {
    for (let gy = -2.2; gy <= 2.21; gy += 0.55) {
      const [dx, dy] = saddleGrad(gx, gy);
      const len = Math.hypot(dx, dy);
      if (len < 0.08) continue;
      const s = 14 * Math.min(1, len / 3.5);
      const px = toX(gx);
      const py = toY(gy);
      oc.beginPath();
      oc.moveTo(px, py);
      oc.lineTo(px - (dx / len) * s, py + (dy / len) * s);
      oc.stroke();
    }
  }

  state.saddle.bgCanvas = off;
  state.saddle.bgCacheKey = bgKey;
  return off;
}

function renderSaddle(c, theme) {
  const { lr, beta, maxSteps, animStep } = state.saddle;
  const data = computeSaddleTrajectories();
  const sIdx = Math.min(data.sgd.pts.length - 1, Math.floor(animStep));
  const mIdx = Math.min(data.mom.pts.length - 1, Math.floor(animStep));
  const curS = data.sgd.pts[sIdx];
  const curM = data.mom.pts[mIdx];

  drawStudioChrome(
    c,
    theme,
    MODEL_META.saddle.tag,
    `Step ${Math.min(maxSteps, Math.floor(animStep))} / ${maxSteps}  ·  η=${lr.toFixed(2)}, β=${beta.toFixed(2)}`,
    'f(x, y) = x² − y² + 0.15(x⁴ + y⁴)   |   Saddle (0, 0): λ₁=+2, λ₂=−2   |   Global Minima (0, ±1.826): f* = −1.667'
  );

  // LEFT CARD: Contour Heatmap & Dual Optimizer Trails
  drawCardPanel(
    c,
    theme,
    48,
    102,
    980,
    904,
    'Saddle Contour Landscape & Particle Trails',
    `x₀ = ${state.saddle.x0.toFixed(2)}, y₀ = ${state.saddle.y0.toFixed(3)}`,
    theme.cyan
  );

  const pRect = { x: 126, y: 192, w: 848, h: 684 };
  const dom = 2.6;
  const toX = (xv) => pRect.x + ((xv + dom) / (2 * dom)) * pRect.w;
  const toY = (yv) => pRect.y + ((dom - yv) / (2 * dom)) * pRect.h;

  c.save();
  drawRoundRectPath(c, pRect.x, pRect.y, pRect.w, pRect.h, 8);
  c.clip();
  const bg = ensureSaddleBgCanvas(theme, pRect.w, pRect.h);
  c.drawImage(bg, pRect.x, pRect.y);

  // Coordinate zero axes
  c.strokeStyle = theme.isDark ? 'rgba(248, 250, 252, 0.25)' : 'rgba(15, 23, 42, 0.28)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(toX(0), pRect.y);
  c.lineTo(toX(0), pRect.y + pRect.h);
  c.moveTo(pRect.x, toY(0));
  c.lineTo(pRect.x + pRect.w, toY(0));
  c.stroke();

  // Critical point markers: Saddle (0, 0) & Global Minima (0, ±1.8257)
  const yStar = Math.sqrt(10 / 3);
  drawGlowDot(c, toX(0), toY(0), 7.5, theme.rose, theme.isDark);
  drawGlowDot(c, toX(0), toY(yStar), 8, theme.emerald, theme.isDark);
  drawGlowDot(c, toX(0), toY(-yStar), 8, theme.emerald, theme.isDark);

  c.font = '700 14px "JetBrains Mono", monospace';
  c.textBaseline = 'middle';
  c.fillStyle = theme.isDark ? '#f8fafc' : '#0f172a';
  c.textAlign = 'left';
  c.fillText('Saddle (0, 0)', toX(0) + 12, toY(0) - 16);
  c.fillStyle = theme.emerald;
  c.fillText('Min (0, +1.83)', toX(0) + 14, toY(yStar));
  c.fillText('Min (0, −1.83)', toX(0) + 14, toY(-yStar));

  // Build animated trails
  const sTrail = [];
  for (let i = 0; i <= sIdx; i += 1) {
    sTrail.push([toX(data.sgd.pts[i].x), toY(data.sgd.pts[i].y)]);
  }
  const mTrail = [];
  for (let i = 0; i <= mIdx; i += 1) {
    mTrail.push([toX(data.mom.pts[i].x), toY(data.mom.pts[i].y)]);
  }

  // Heavy-Ball trail (emerald/cyan) & Vanilla SGD trail (amber/rose)
  drawGlowPath(c, sTrail, theme.amber, 3.8, theme.isDark);
  drawGlowPath(c, mTrail, theme.emerald, 4.2, theme.isDark);

  // Start point
  drawGlowDot(c, toX(state.saddle.x0), toY(state.saddle.y0), 6.5, theme.text, false);

  // Current moving optimizer particles
  drawGlowDot(c, toX(curS.x), toY(curS.y), 9.5, theme.amber, theme.isDark);
  drawGlowDot(c, toX(curM.x), toY(curM.y), 10.5, theme.emerald, theme.isDark);

  // Floating particle tags
  c.font = '700 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.amberSoft;
  c.fillText(`SGD`, toX(curS.x) + 14, toY(curS.y) - 10);
  c.fillStyle = theme.emerald;
  c.fillText(`HB`, toX(curM.x) + 14, toY(curM.y) + 12);
  c.restore();

  c.strokeStyle = theme.border;
  c.lineWidth = 1.6;
  drawRoundRectPath(c, pRect.x, pRect.y, pRect.w, pRect.h, 8);
  c.stroke();

  // Status banner inside left card
  const escS = data.sgd.escapeStep !== null ? `t=${data.sgd.escapeStep}` : (data.sgd.diverged ? 'DIVERGED' : 'Stalled');
  const escM = data.mom.escapeStep !== null ? `t=${data.mom.escapeStep}` : (data.mom.diverged ? 'DIVERGED' : 'Stalled');
  const bannerTxt = `Escape Step  ·  Heavy-Ball (β=${beta.toFixed(2)}): ${escM}   vs.   Vanilla SGD: ${escS}`;
  c.font = '600 16px "JetBrains Mono", monospace';
  const bw = c.measureText(bannerTxt).width + 32;
  drawRoundRectPath(c, pRect.x, 898, Math.min(pRect.w, bw), 38, 8);
  c.fillStyle = theme.isDark ? 'rgba(8, 14, 31, 0.90)' : 'rgba(255, 255, 255, 0.94)';
  c.fill();
  c.strokeStyle = theme.emerald;
  c.lineWidth = 1.5;
  c.stroke();
  c.fillStyle = theme.text;
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  c.fillText(bannerTxt, pRect.x + 16, 917);

  // Legend row
  c.font = '600 15px Inter, sans-serif';
  const sLeg = [
    { col: theme.emerald, lbl: 'Heavy-Ball Momentum (β > 0)' },
    { col: theme.amber, lbl: 'Vanilla SGD (β = 0)' },
    { col: theme.rose, lbl: 'Saddle (0, 0)' },
    { col: theme.cyanSoft, lbl: 'f = 0 Separatrix' }
  ];
  let lx = pRect.x;
  for (const item of sLeg) {
    c.fillStyle = item.col;
    c.fillRect(lx, 962, 20, 5);
    c.fillStyle = theme.muted;
    c.fillText(item.lbl, lx + 28, 964);
    lx += c.measureText(item.lbl).width + 54;
  }

  // TOP-RIGHT CARD: Loss Curve f(x_t, y_t) vs Iteration t
  drawCardPanel(
    c,
    theme,
    1056,
    102,
    816,
    438,
    'Objective Loss  f(x_t, y_t)  vs.  Iteration',
    `f* = ${data.fMin.toFixed(3)}`,
    theme.emerald
  );

  const lRect = { x: 1144, y: 188, w: 694, h: 288 };
  const fPeak = Math.max(1.5, Math.min(8.0, Math.max(data.sgd.pts[0].f, data.mom.pts[0].f) + 0.5));
  const lMap = drawAxesBox(
    c,
    theme,
    lRect,
    0,
    maxSteps,
    -2.0,
    fPeak,
    [0, 40, 80, 120, 160],
    [-1.5, 0, Math.round(fPeak * 0.5), Math.round(fPeak)],
    'Iteration t',
    'Loss f(x, y)'
  );

  c.save();
  c.beginPath();
  c.rect(lRect.x, lRect.y, lRect.w, lRect.h);
  c.clip();

  // Reference lines: saddle f=0 and global min f*=-1.667
  c.strokeStyle = theme.rose;
  c.setLineDash([6, 6]);
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(lRect.x, lMap.toPxY(0));
  c.lineTo(lRect.x + lRect.w, lMap.toPxY(0));
  c.stroke();

  c.strokeStyle = theme.emerald;
  c.beginPath();
  c.moveTo(lRect.x, lMap.toPxY(data.fMin));
  c.lineTo(lRect.x + lRect.w, lMap.toPxY(data.fMin));
  c.stroke();
  c.setLineDash([]);

  // Faint full preview curves
  const sFull = data.sgd.pts.map((p) => [lMap.toPxX(p.t), lMap.toPxY(Math.max(-2.0, Math.min(fPeak, p.f)))]);
  const mFull = data.mom.pts.map((p) => [lMap.toPxX(p.t), lMap.toPxY(Math.max(-2.0, Math.min(fPeak, p.f)))]);
  c.globalAlpha = 0.25;
  drawGlowPath(c, sFull, theme.amber, 2.0, false);
  drawGlowPath(c, mFull, theme.emerald, 2.0, false);
  c.globalAlpha = 1;

  // Animated progress curves
  drawGlowPath(c, sFull.slice(0, sIdx + 1), theme.amber, 3.4, theme.isDark);
  drawGlowPath(c, mFull.slice(0, mIdx + 1), theme.emerald, 3.6, theme.isDark);
  drawGlowDot(c, lMap.toPxX(curS.t), lMap.toPxY(Math.max(-2.0, Math.min(fPeak, curS.f))), 7, theme.amber, theme.isDark);
  drawGlowDot(c, lMap.toPxX(curM.t), lMap.toPxY(Math.max(-2.0, Math.min(fPeak, curM.f))), 7, theme.emerald, theme.isDark);

  c.font = '600 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.rose;
  c.textAlign = 'right';
  c.fillText('Saddle Plateau f = 0', lRect.x + lRect.w - 10, lMap.toPxY(0) - 12);
  c.restore();

  // BOTTOM-RIGHT CARD: Log Gradient Norm log10(||∇f||) + Escape Telemetry
  drawCardPanel(
    c,
    theme,
    1056,
    562,
    816,
    444,
    'Gradient Norm  log₁₀ ‖∇f(x_t, y_t)‖  & Escape Race',
    `Δt = ${data.sgd.escapeStep !== null && data.mom.escapeStep !== null ? `${data.sgd.escapeStep - data.mom.escapeStep} steps` : 'Live'}`,
    theme.amber
  );

  const gRect = { x: 1144, y: 650, w: 694, h: 222 };
  const gMap = drawAxesBox(
    c,
    theme,
    gRect,
    0,
    maxSteps,
    -3.5,
    1.5,
    [0, 40, 80, 120, 160],
    [-3, -2, -1, 0, 1],
    'Iteration t',
    'log₁₀ ‖∇f‖'
  );

  c.save();
  c.beginPath();
  c.rect(gRect.x, gRect.y, gRect.w, gRect.h);
  c.clip();

  const sgFull = data.sgd.pts.map((p) => [gMap.toPxX(p.t), gMap.toPxY(Math.max(-3.5, Math.min(1.5, Math.log10(Math.max(1e-4, p.gNorm)))))]);
  const mgFull = data.mom.pts.map((p) => [gMap.toPxX(p.t), gMap.toPxY(Math.max(-3.5, Math.min(1.5, Math.log10(Math.max(1e-4, p.gNorm)))))]);
  c.globalAlpha = 0.25;
  drawGlowPath(c, sgFull, theme.amber, 2.0, false);
  drawGlowPath(c, mgFull, theme.emerald, 2.0, false);
  c.globalAlpha = 1;

  drawGlowPath(c, sgFull.slice(0, sIdx + 1), theme.amber, 3.2, theme.isDark);
  drawGlowPath(c, mgFull.slice(0, mIdx + 1), theme.emerald, 3.4, theme.isDark);
  drawGlowDot(c, gMap.toPxX(curS.t), gMap.toPxY(Math.max(-3.5, Math.min(1.5, Math.log10(Math.max(1e-4, curS.gNorm))))), 6.5, theme.amber, theme.isDark);
  drawGlowDot(c, gMap.toPxX(curM.t), gMap.toPxY(Math.max(-3.5, Math.min(1.5, Math.log10(Math.max(1e-4, curM.gNorm))))), 6.5, theme.emerald, theme.isDark);
  c.restore();

  // Compact bottom summary strip
  const boxY = 930;
  const sBoxes = [
    ['SGD Loss', `${curS.f.toFixed(3)}`, theme.amber],
    ['HB Loss', `${curM.f.toFixed(3)}`, theme.emerald],
    ['SGD ‖∇f‖', `${curS.gNorm.toFixed(3)}`, theme.amberSoft],
    ['HB ‖∇f‖', `${curM.gNorm.toFixed(3)}`, theme.cyanSoft]
  ];
  sBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 1090 + idx * 190;
    drawRoundRectPath(c, bx, boxY, 178, 52, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 12px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 12, boxY + 17);
    c.font = '700 16px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 12, boxY + 37);
  });
}

// ---------------------------------------------------------------------------
// Model 11: Chaotic Double Pendulum & Lyapunov Divergence (Twin RK4)
// ---------------------------------------------------------------------------
function wrapAnglePi(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

function dpDeriv(st, m1, m2, l1, l2, g) {
  const d = st.th1 - st.th2;
  const cosD = Math.cos(d);
  const sinD = Math.sin(d);
  const denom = 2 * m1 + m2 - m2 * Math.cos(2 * d);
  const dw1 = (
    -g * (2 * m1 + m2) * Math.sin(st.th1)
    - m2 * g * Math.sin(st.th1 - 2 * st.th2)
    - 2 * sinD * m2 * (st.w2 * st.w2 * l2 + st.w1 * st.w1 * l1 * cosD)
  ) / (l1 * denom);
  const dw2 = (
    2 * sinD * (
      st.w1 * st.w1 * l1 * (m1 + m2)
      + g * (m1 + m2) * Math.cos(st.th1)
      + st.w2 * st.w2 * l2 * m2 * cosD
    )
  ) / (l2 * denom);
  return { dth1: st.w1, dth2: st.w2, dw1, dw2 };
}

function dpStepRK4(st, h, m1, m2, l1, l2, g) {
  const k1 = dpDeriv(st, m1, m2, l1, l2, g);
  const s2 = {
    th1: st.th1 + 0.5 * h * k1.dth1,
    th2: st.th2 + 0.5 * h * k1.dth2,
    w1: st.w1 + 0.5 * h * k1.dw1,
    w2: st.w2 + 0.5 * h * k1.dw2
  };
  const k2 = dpDeriv(s2, m1, m2, l1, l2, g);
  const s3 = {
    th1: st.th1 + 0.5 * h * k2.dth1,
    th2: st.th2 + 0.5 * h * k2.dth2,
    w1: st.w1 + 0.5 * h * k2.dw1,
    w2: st.w2 + 0.5 * h * k2.dw2
  };
  const k3 = dpDeriv(s3, m1, m2, l1, l2, g);
  const s4 = {
    th1: st.th1 + h * k3.dth1,
    th2: st.th2 + h * k3.dth2,
    w1: st.w1 + h * k3.dw1,
    w2: st.w2 + h * k3.dw2
  };
  const k4 = dpDeriv(s4, m1, m2, l1, l2, g);
  return {
    th1: st.th1 + (h / 6) * (k1.dth1 + 2 * k2.dth1 + 2 * k3.dth1 + k4.dth1),
    th2: st.th2 + (h / 6) * (k1.dth2 + 2 * k2.dth2 + 2 * k3.dth2 + k4.dth2),
    w1: st.w1 + (h / 6) * (k1.dw1 + 2 * k2.dw1 + 2 * k3.dw1 + k4.dw1),
    w2: st.w2 + (h / 6) * (k1.dw2 + 2 * k2.dw2 + 2 * k3.dw2 + k4.dw2)
  };
}

function dpEnergy(st, m1, m2, l1, l2, g) {
  const { th1, th2, w1, w2 } = st;
  const ke = 0.5 * m1 * l1 * l1 * w1 * w1
    + 0.5 * m2 * (l1 * l1 * w1 * w1 + l2 * l2 * w2 * w2 + 2 * l1 * l2 * w1 * w2 * Math.cos(th1 - th2));
  const pe = -(m1 + m2) * g * l1 * Math.cos(th1) - m2 * g * l2 * Math.cos(th2);
  return ke + pe;
}

function dpPositions(st, l1, l2) {
  const x1 = l1 * Math.sin(st.th1);
  const y1 = l1 * Math.cos(st.th1);
  const x2 = x1 + l2 * Math.sin(st.th2);
  const y2 = y1 + l2 * Math.cos(st.th2);
  return { x1, y1, x2, y2 };
}

function resetDoublePendulumRun() {
  const dp = state.double_pendulum;
  const m1 = 1.0;
  const m2 = dp.m2Ratio;
  const l1 = 1.0;
  const l2 = dp.l2Ratio;
  const g = dp.g;
  dp.simTime = 0.0;
  dp.a = { th1: 2.15, th2: 2.40, w1: 0.0, w2: 0.0 };
  dp.b = { th1: 2.15 + dp.deltaTheta0, th2: 2.40, w1: 0.0, w2: 0.0 };
  dp.e0A = dpEnergy(dp.a, m1, m2, l1, l2, g);
  dp.e0B = dpEnergy(dp.b, m1, m2, l1, l2, g);
  const pA = dpPositions(dp.a, l1, l2);
  const pB = dpPositions(dp.b, l1, l2);
  dp.trailA = [[pA.x2, pA.y2]];
  dp.trailB = [[pB.x2, pB.y2]];
  dp.history = [{
    t: 0.0,
    dTheta: dp.deltaTheta0,
    logDTheta: Math.log10(dp.deltaTheta0),
    relEA: 0.0,
    relEB: 0.0
  }];
}

function stepDoublePendulum(dt) {
  const dp = state.double_pendulum;
  if (!dp.history.length) resetDoublePendulumRun();
  const m1 = 1.0;
  const m2 = dp.m2Ratio;
  const l1 = 1.0;
  const l2 = dp.l2Ratio;
  const g = dp.g;

  const hMax = 0.005;
  const substeps = Math.max(1, Math.ceil(dt / hMax));
  const h = dt / substeps;
  for (let i = 0; i < substeps; i += 1) {
    dp.a = dpStepRK4(dp.a, h, m1, m2, l1, l2, g);
    dp.b = dpStepRK4(dp.b, h, m1, m2, l1, l2, g);
    dp.simTime += h;
  }

  const pA = dpPositions(dp.a, l1, l2);
  const pB = dpPositions(dp.b, l1, l2);
  dp.trailA.push([pA.x2, pA.y2]);
  dp.trailB.push([pB.x2, pB.y2]);
  if (dp.trailA.length > 260) dp.trailA.shift();
  if (dp.trailB.length > 260) dp.trailB.shift();

  const d1 = wrapAnglePi(dp.b.th1 - dp.a.th1);
  const d2 = wrapAnglePi(dp.b.th2 - dp.a.th2);
  const dTheta = Math.max(1e-7, Math.hypot(d1, d2));
  const eA = dpEnergy(dp.a, m1, m2, l1, l2, g);
  const eB = dpEnergy(dp.b, m1, m2, l1, l2, g);
  const relEA = Math.abs(eA - dp.e0A) / Math.max(1e-6, Math.abs(dp.e0A));
  const relEB = Math.abs(eB - dp.e0B) / Math.max(1e-6, Math.abs(dp.e0B));

  const last = dp.history[dp.history.length - 1];
  if (!last || dp.simTime - last.t >= 0.04) {
    dp.history.push({
      t: dp.simTime,
      dTheta,
      logDTheta: Math.log10(dTheta),
      relEA,
      relEB
    });
    if (dp.history.length > 650) dp.history.shift();
  }

  if (dp.simTime >= dp.tMax) {
    resetDoublePendulumRun();
  }
}

function computeDoublePendulumMetrics() {
  const dp = state.double_pendulum;
  if (!dp.history.length) resetDoublePendulumRun();
  const latest = dp.history[dp.history.length - 1];

  // Linear regression on ln|Δθ(t)| during the exponential growth window
  const pts = dp.history.filter((p) => p.logDTheta >= -2.98 && p.logDTheta <= -0.35);
  let lambda = null;
  let intercept = Math.log(dp.deltaTheta0);
  let tStart = 0;
  let tEnd = 0;
  if (pts.length >= 8) {
    let sumT = 0;
    let sumY = 0;
    let sumTT = 0;
    let sumTY = 0;
    for (const p of pts) {
      const y = Math.log(Math.max(1e-7, p.dTheta));
      sumT += p.t;
      sumY += y;
      sumTT += p.t * p.t;
      sumTY += p.t * y;
    }
    const n = pts.length;
    const denom = n * sumTT - sumT * sumT;
    if (Math.abs(denom) > 1e-9) {
      lambda = (n * sumTY - sumT * sumY) / denom;
      intercept = (sumY - lambda * sumT) / n;
      tStart = pts[0].t;
      tEnd = pts[pts.length - 1].t;
    }
  }
  const relE = Math.max(latest.relEA, latest.relEB);
  return {
    dTheta: latest.dTheta,
    logDTheta: latest.logDTheta,
    relEA: latest.relEA,
    relEB: latest.relEB,
    relE,
    e0A: dp.e0A,
    lambda,
    intercept,
    tStart,
    tEnd,
    regime: latest.dTheta > 0.35 ? 'Diverged (Chaos)' : (latest.dTheta > 0.02 ? 'Exponential Split' : 'Shadowing')
  };
}

function renderDoublePendulum(c, theme) {
  const dp = state.double_pendulum;
  const m = computeDoublePendulumMetrics();
  const l1 = 1.0;
  const l2 = dp.l2Ratio;
  const m1 = 1.0;
  const m2 = dp.m2Ratio;
  const pA = dpPositions(dp.a, l1, l2);
  const pB = dpPositions(dp.b, l1, l2);

  drawStudioChrome(
    c,
    theme,
    MODEL_META.double_pendulum.tag,
    `RK4  |ΔE/E₀| = ${m.relE.toExponential(1)}  ·  ${m.regime}`,
    `Double Pendulum Twin RK4 (h≤5ms) · m₂/m₁=${m2.toFixed(1)} · L₂/L₁=${l2.toFixed(2)} · g=${dp.g.toFixed(1)} m/s² · Δθ₀=0.001 rad`
  );

  // LEFT CARD: Twin Pendulum Arena & Fading Trails
  drawCardPanel(
    c,
    theme,
    48,
    102,
    980,
    904,
    'Twin Double Pendulum Arena  (Δθ₀ = 0.001 rad)',
    `t = ${dp.simTime.toFixed(2)} s`,
    theme.cyan
  );

  const arena = { x: 86, y: 188, w: 904, h: 690 };
  drawRoundRectPath(c, arena.x, arena.y, arena.w, arena.h, 10);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.4;
  c.stroke();

  const cx = arena.x + arena.w * 0.5;
  const cy = arena.y + arena.h * 0.45;
  const maxReach = l1 + l2;
  const scale = Math.min(arena.w * 0.44, arena.h * 0.46) / maxReach;

  const toPx = (wx, wy) => [cx + wx * scale, cy + wy * scale];

  c.save();
  drawRoundRectPath(c, arena.x, arena.y, arena.w, arena.h, 10);
  c.clip();

  // Concentric reach rings and pivot crosshair
  c.strokeStyle = theme.isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(100, 116, 139, 0.18)';
  c.lineWidth = 1.1;
  c.setLineDash([5, 6]);
  for (const rFrac of [0.5, 1.0]) {
    c.beginPath();
    c.arc(cx, cy, maxReach * rFrac * scale, 0, Math.PI * 2);
    c.stroke();
  }
  c.setLineDash([]);
  c.beginPath();
  c.moveTo(arena.x, cy);
  c.lineTo(arena.x + arena.w, cy);
  c.moveTo(cx, arena.y);
  c.lineTo(cx, arena.y + arena.h);
  c.stroke();

  // Fading bob-2 trails (segmented for smooth alpha fade)
  const drawFadingTrail = (trail, rgbDark, rgbLight) => {
    const n = trail.length;
    if (n < 2) return;
    const rgb = theme.isDark ? rgbDark : rgbLight;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (let i = 1; i < n; i += 1) {
      const alpha = (i / n) ** 1.7 * (theme.isDark ? 0.85 : 0.72);
      const [px0, py0] = toPx(trail[i - 1][0], trail[i - 1][1]);
      const [px1, py1] = toPx(trail[i][0], trail[i][1]);
      c.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      c.lineWidth = 1.2 + (i / n) * 2.8;
      c.beginPath();
      c.moveTo(px0, py0);
      c.lineTo(px1, py1);
      c.stroke();
    }
  };
  drawFadingTrail(dp.trailB, '245, 158, 11', '180, 83, 9');
  drawFadingTrail(dp.trailA, '56, 189, 248', '15, 76, 129');

  const r1 = 10 + 4.5 * Math.sqrt(m1);
  const r2 = 10 + 4.5 * Math.sqrt(m2);

  // Twin B rods & bobs (amber)
  const [b1x, b1y] = toPx(pB.x1, pB.y1);
  const [b2x, b2y] = toPx(pB.x2, pB.y2);
  c.globalAlpha = 0.9;
  drawGlowPath(c, [[cx, cy], [b1x, b1y], [b2x, b2y]], theme.amber, 4.2, theme.isDark);
  drawGlowDot(c, b1x, b1y, r1 * 0.92, theme.amberSoft, theme.isDark);
  drawGlowDot(c, b2x, b2y, r2 * 0.96, theme.amber, theme.isDark);
  c.globalAlpha = 1;

  // Twin A rods & bobs (cyan)
  const [a1x, a1y] = toPx(pA.x1, pA.y1);
  const [a2x, a2y] = toPx(pA.x2, pA.y2);
  drawGlowPath(c, [[cx, cy], [a1x, a1y], [a2x, a2y]], theme.cyan, 4.8, theme.isDark);
  drawGlowDot(c, a1x, a1y, r1, theme.cyanSoft, theme.isDark);
  drawGlowDot(c, a2x, a2y, r2, theme.cyan, theme.isDark);

  // Pivot anchor
  drawGlowDot(c, cx, cy, 8, theme.text, false);

  // Live divergence badge inside arena
  const badgeStr = `|Δθ(t)| = ${m.dTheta.toFixed(4)} rad  ·  log₁₀|Δθ| = ${m.logDTheta.toFixed(2)}`;
  c.font = '600 16px "JetBrains Mono", monospace';
  const bw = c.measureText(badgeStr).width + 30;
  drawRoundRectPath(c, arena.x + 18, arena.y + 18, bw, 36, 8);
  c.fillStyle = theme.isDark ? 'rgba(8, 14, 31, 0.88)' : 'rgba(255, 255, 255, 0.92)';
  c.fill();
  c.strokeStyle = m.dTheta > 0.35 ? theme.rose : theme.cyan;
  c.lineWidth = 1.5;
  c.stroke();
  c.fillStyle = theme.text;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(badgeStr, arena.x + 33, arena.y + 36);
  c.restore();

  // Legend row
  c.font = '600 15px Inter, sans-serif';
  const legItems = [
    { col: theme.cyan, lbl: 'Twin A (θ₁₀ = 2.150 rad)' },
    { col: theme.amber, lbl: 'Twin B (θ₁₀ = 2.151 rad)' },
    { col: theme.emerald, lbl: 'Lyapunov Fit λ' }
  ];
  let lx = arena.x;
  for (const item of legItems) {
    c.fillStyle = item.col;
    c.fillRect(lx, 940, 22, 5);
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(item.lbl, lx + 30, 942);
    lx += c.measureText(item.lbl).width + 64;
  }

  const xMax = Math.max(12, Math.ceil(dp.simTime / 4) * 4);
  const xStep = xMax <= 12 ? 3 : (xMax <= 16 ? 4 : 6);
  const xTicks = [];
  for (let xt = 0; xt <= xMax; xt += xStep) xTicks.push(xt);

  // TOP-RIGHT CARD: Phase Divergence log10|Δθ(t)|
  drawCardPanel(
    c,
    theme,
    1056,
    102,
    816,
    438,
    'Phase Divergence  log₁₀|Δθ(t)|',
    m.lambda !== null ? `λ ≈ ${m.lambda.toFixed(2)} s⁻¹` : 'Collecting slope…',
    theme.amber
  );

  const dRect = { x: 1144, y: 188, w: 694, h: 288 };
  const dMap = drawAxesBox(
    c,
    theme,
    dRect,
    0,
    xMax,
    -3.5,
    0.8,
    xTicks,
    [-3, -2, -1, 0],
    'Time t (s)',
    'log₁₀|Δθ(t)|'
  );

  c.save();
  c.beginPath();
  c.rect(dRect.x, dRect.y, dRect.w, dRect.h);
  c.clip();

  // Reference lines: initial separation & saturation (~π)
  c.strokeStyle = theme.muted;
  c.setLineDash([6, 6]);
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(dRect.x, dMap.toPxY(-3.0));
  c.lineTo(dRect.x + dRect.w, dMap.toPxY(-3.0));
  c.moveTo(dRect.x, dMap.toPxY(Math.log10(Math.PI)));
  c.lineTo(dRect.x + dRect.w, dMap.toPxY(Math.log10(Math.PI)));
  c.stroke();
  c.setLineDash([]);

  const divPts = dp.history.map((p) => [
    dMap.toPxX(p.t),
    dMap.toPxY(Math.max(-3.48, Math.min(0.75, p.logDTheta)))
  ]);
  drawGlowPath(c, divPts, theme.amber, 3.2, theme.isDark);
  if (divPts.length) {
    const lastPt = divPts[divPts.length - 1];
    drawGlowDot(c, lastPt[0], lastPt[1], 6.5, theme.amber, theme.isDark);
  }

  // Fitted Lyapunov line in log10 space
  if (m.lambda !== null && m.tEnd > m.tStart + 0.5) {
    const ln10 = Math.LN10;
    const y0Fit = (m.intercept + m.lambda * m.tStart) / ln10;
    const y1Fit = (m.intercept + m.lambda * m.tEnd) / ln10;
    drawGlowPath(
      c,
      [[dMap.toPxX(m.tStart), dMap.toPxY(y0Fit)], [dMap.toPxX(m.tEnd), dMap.toPxY(y1Fit)]],
      theme.emerald,
      2.6,
      false,
      true
    );
  }

  c.font = '600 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'right';
  c.fillText('Saturation ≈ log₁₀(π)', dRect.x + dRect.w - 10, dMap.toPxY(Math.log10(Math.PI)) - 12);
  c.fillText('Δθ₀ = 0.001 rad', dRect.x + dRect.w - 10, dMap.toPxY(-3.0) + 14);
  c.restore();

  // BOTTOM-RIGHT CARD: Mechanical Energy Drift |ΔE/E0|
  drawCardPanel(
    c,
    theme,
    1056,
    562,
    816,
    444,
    'Energy Conservation  log₁₀|ΔE(t) / E₀|',
    `E₀ = ${m.e0A.toFixed(2)} J`,
    theme.emerald
  );

  const eRect = { x: 1144, y: 650, w: 694, h: 222 };
  const eMap = drawAxesBox(
    c,
    theme,
    eRect,
    0,
    xMax,
    -11,
    -2,
    xTicks,
    [-10, -8, -6, -4, -2],
    'Time t (s)',
    'log₁₀|ΔE/E₀|'
  );

  c.save();
  c.beginPath();
  c.rect(eRect.x, eRect.y, eRect.w, eRect.h);
  c.clip();

  const eAPts = dp.history.map((p) => [
    eMap.toPxX(p.t),
    eMap.toPxY(Math.max(-10.85, Math.min(-2.1, Math.log10(Math.max(1e-11, p.relEA)))))
  ]);
  const eBPts = dp.history.map((p) => [
    eMap.toPxX(p.t),
    eMap.toPxY(Math.max(-10.85, Math.min(-2.1, Math.log10(Math.max(1e-11, p.relEB)))))
  ]);
  drawGlowPath(c, eBPts, theme.amber, 2.4, false);
  drawGlowPath(c, eAPts, theme.emerald, 2.8, theme.isDark);
  c.restore();

  // Compact bottom readout strip
  const boxY = 930;
  const dpBoxes = [
    ['Initial E₀', `${m.e0A.toFixed(2)} J`, theme.cyanSoft],
    ['Drift |ΔE/E₀|', m.relE.toExponential(2), theme.emerald],
    ['Lyapunov λ', m.lambda !== null ? `${m.lambda.toFixed(2)} s⁻¹` : '—', theme.amberSoft],
    ['Sep |Δθ(t)|', `${m.dTheta.toFixed(4)} rad`, m.dTheta > 0.35 ? theme.rose : theme.cyan]
  ];
  dpBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 1090 + idx * 190;
    drawRoundRectPath(c, bx, boxY, 178, 52, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 12px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 12, boxY + 17);
    c.font = '700 16px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 12, boxY + 37);
  });
}

// ---------------------------------------------------------------------------
// Model 12: Complex Fourier Epicycles Drawing Engine
// ---------------------------------------------------------------------------
function resampleClosedPolygon(vertices, M) {
  const segLen = [];
  let total = 0;
  for (let i = 0; i < vertices.length; i += 1) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segLen.push(d);
    total += d;
  }
  const out = [];
  let segIdx = 0;
  let accum = 0;
  for (let m = 0; m < M; m += 1) {
    const target = (m / M) * total;
    while (segIdx < vertices.length - 1 && accum + segLen[segIdx] < target) {
      accum += segLen[segIdx];
      segIdx += 1;
    }
    const localT = segLen[segIdx] > 1e-9 ? (target - accum) / segLen[segIdx] : 0;
    const a = vertices[segIdx];
    const b = vertices[(segIdx + 1) % vertices.length];
    out.push([a[0] + (b[0] - a[0]) * localT, a[1] + (b[1] - a[1]) * localT]);
  }
  return out;
}

function buildFourierContour(shape, M = 256) {
  if (shape === 'cardioid') {
    const pts = [];
    for (let m = 0; m < M; m += 1) {
      const t = (m / M) * Math.PI * 2;
      const r = 1.0 - Math.sin(t);
      pts.push([r * Math.cos(t) * 0.62, (r * Math.sin(t) + 0.62) * 0.62]);
    }
    return pts;
  }
  if (shape === 'star') {
    const verts = [];
    for (let i = 0; i < 10; i += 1) {
      const ang = Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 0.96 : 0.40;
      verts.push([rad * Math.cos(ang), rad * Math.sin(ang)]);
    }
    return resampleClosedPolygon(verts, M);
  }
  if (shape === 'square') {
    const s = 0.78;
    return resampleClosedPolygon([[s, -s], [s, s], [-s, s], [-s, -s]], M);
  }
  // Default: trefoil knot projection
  const pts = [];
  for (let m = 0; m < M; m += 1) {
    const t = (m / M) * Math.PI * 2;
    pts.push([
      (Math.sin(t) + 2.0 * Math.sin(2.0 * t)) / 3.05,
      (Math.cos(t) - 2.0 * Math.cos(2.0 * t)) / 3.05
    ]);
  }
  return pts;
}

function getFourierCache() {
  const fe = state.fourier_epicycles;
  if (fe.cacheKey === fe.shape && fe.cache) return fe.cache;

  const M = 256;
  const pts = buildFourierContour(fe.shape, M);
  let totalEnergy = 0;
  for (let m = 0; m < M; m += 1) {
    totalEnergy += pts[m][0] * pts[m][0] + pts[m][1] * pts[m][1];
  }
  totalEnergy /= M;

  const kMax = 64;
  let c0 = { k: 0, re: 0, im: 0, mag: 0, phase: 0 };
  const acModes = [];
  const byK = new Map();

  for (let k = -kMax; k <= kMax; k += 1) {
    let re = 0;
    let im = 0;
    const factor = (-2 * Math.PI * k) / M;
    for (let m = 0; m < M; m += 1) {
      const ang = factor * m;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const x = pts[m][0];
      const y = pts[m][1];
      re += x * ca - y * sa;
      im += x * sa + y * ca;
    }
    re /= M;
    im /= M;
    const mag = Math.hypot(re, im);
    const mode = { k, re, im, mag, phase: Math.atan2(im, re) };
    byK.set(k, mode);
    if (k === 0) c0 = mode;
    else acModes.push(mode);
  }

  acModes.sort((a, b) => b.mag - a.mag);

  const acTotal = Math.max(1e-12, totalEnergy - c0.mag * c0.mag);
  const rmsByN = [Math.sqrt(Math.max(0, totalEnergy - c0.mag * c0.mag))];
  const energyPctByN = [0];
  let cumSq = 0;
  for (let n = 1; n <= 32; n += 1) {
    const m = acModes[n - 1];
    cumSq += m.mag * m.mag;
    const resid = Math.max(0, totalEnergy - c0.mag * c0.mag - cumSq);
    rmsByN.push(Math.sqrt(resid));
    energyPctByN.push(Math.min(100, (cumSq / acTotal) * 100));
  }

  fe.cache = { M, pts, c0, acModes, byK, totalEnergy, acTotal, rmsByN, energyPctByN };
  fe.cacheKey = fe.shape;
  return fe.cache;
}

function evalFourierChain(cache, nHarmonics, tPhase) {
  let x = cache.c0.re;
  let y = cache.c0.im;
  const joints = [[x, y]];
  const radii = [];
  const modes = cache.acModes.slice(0, nHarmonics);
  for (let i = 0; i < modes.length; i += 1) {
    const m = modes[i];
    const ang = m.k * tPhase + m.phase;
    x += m.mag * Math.cos(ang);
    y += m.mag * Math.sin(ang);
    radii.push(m.mag);
    joints.push([x, y]);
  }
  return { x, y, joints, radii, modes };
}

function computeFourierQuantities() {
  const fe = state.fourier_epicycles;
  const cache = getFourierCache();
  const n = Math.max(1, Math.min(32, Math.round(fe.nHarmonics)));
  const rms = cache.rmsByN[n];
  const energyPct = cache.energyPctByN[n];
  const dom = cache.acModes[0];
  return { n, rms, energyPct, domK: dom ? dom.k : 1, domMag: dom ? dom.mag : 0, cache };
}

function renderFourierEpicycles(c, theme) {
  const fe = state.fourier_epicycles;
  const q = computeFourierQuantities();
  const { cache, n, rms, energyPct } = q;

  const shapeLabels = {
    trefoil: 'Trefoil',
    cardioid: 'Cardioid',
    star: 'Star Polygon',
    square: 'Square Pulse'
  };
  const shapeName = shapeLabels[fe.shape] || 'Trefoil';

  drawStudioChrome(
    c,
    theme,
    MODEL_META.fourier_epicycles.tag,
    `N = ${n} Harmonics  ·  RMS = ${rms.toFixed(4)}`,
    `Complex Fourier Epicycles · Shape=${shapeName} · ẑ_N(t) = c₀ + Σ c_k e^{ikt} · Energy Kept = ${energyPct.toFixed(2)}%`
  );

  // LEFT CARD: Epicycle Rotating Phasor Chain
  drawCardPanel(
    c,
    theme,
    48,
    102,
    980,
    904,
    `Epicycle Phasor Chain  —  ${shapeName}`,
    `N = ${n} / 32 rotating vectors`,
    theme.cyan
  );

  const stage = { x: 86, y: 188, w: 904, h: 690 };
  drawRoundRectPath(c, stage.x, stage.y, stage.w, stage.h, 10);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.4;
  c.stroke();

  const cx = stage.x + stage.w * 0.5;
  const cy = stage.y + stage.h * 0.5;
  const scale = Math.min(stage.w, stage.h) * 0.40;
  const toPx = (wx, wy) => [cx + wx * scale, cy - wy * scale];

  c.save();
  drawRoundRectPath(c, stage.x, stage.y, stage.w, stage.h, 10);
  c.clip();

  // Axes hairlines
  c.strokeStyle = theme.isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(100, 116, 139, 0.2)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(stage.x, cy);
  c.lineTo(stage.x + stage.w, cy);
  c.moveTo(cx, stage.y);
  c.lineTo(cx, stage.y + stage.h);
  c.stroke();

  // Faint target contour silhouette (dashed)
  const targetPts = cache.pts.map(([wx, wy]) => toPx(wx, wy));
  targetPts.push(targetPts[0]);
  c.save();
  c.strokeStyle = theme.isDark ? 'rgba(148, 163, 184, 0.34)' : 'rgba(71, 85, 105, 0.30)';
  c.setLineDash([7, 7]);
  c.lineWidth = 2.0;
  c.beginPath();
  c.moveTo(targetPts[0][0], targetPts[0][1]);
  for (let i = 1; i < targetPts.length; i += 1) c.lineTo(targetPts[i][0], targetPts[i][1]);
  c.stroke();
  c.restore();

  // Faint full closed N-harmonic reconstruction curve
  const fullPts = [];
  const sampleN = 240;
  for (let i = 0; i <= sampleN; i += 1) {
    const t = (i / sampleN) * Math.PI * 2;
    const ev = evalFourierChain(cache, n, t);
    fullPts.push(toPx(ev.x, ev.y));
  }
  c.save();
  c.globalAlpha = theme.isDark ? 0.22 : 0.26;
  drawGlowPath(c, fullPts, theme.cyanSoft, 2.2, false);
  c.restore();

  // Rotating epicycle chain at current phase
  const cur = evalFourierChain(cache, n, fe.phase);
  for (let i = 0; i < cur.radii.length; i += 1) {
    const [j0x, j0y] = toPx(cur.joints[i][0], cur.joints[i][1]);
    const [j1x, j1y] = toPx(cur.joints[i + 1][0], cur.joints[i + 1][1]);
    const radPx = cur.radii[i] * scale;
    if (radPx >= 1.5) {
      c.strokeStyle = theme.isDark ? 'rgba(125, 211, 252, 0.24)' : 'rgba(15, 76, 129, 0.22)';
      c.lineWidth = 1.25;
      c.beginPath();
      c.arc(j0x, j0y, radPx, 0, Math.PI * 2);
      c.stroke();
    }
    c.strokeStyle = i === 0 ? theme.amberSoft : (theme.isDark ? 'rgba(248, 250, 252, 0.72)' : 'rgba(15, 23, 42, 0.65)');
    c.lineWidth = i === 0 ? 2.6 : 1.7;
    c.beginPath();
    c.moveTo(j0x, j0y);
    c.lineTo(j1x, j1y);
    c.stroke();

    if (radPx >= 4) {
      c.fillStyle = theme.isDark ? '#e2e8f0' : '#334155';
      c.beginPath();
      c.arc(j1x, j1y, 2.6, 0, Math.PI * 2);
      c.fill();
    }
  }

  // Active traced path up to current phase
  if (fe.trace.length >= 2) {
    const tPx = fe.trace.map(([wx, wy]) => toPx(wx, wy));
    drawGlowPath(c, tPx, theme.emerald, 3.8, theme.isDark);
  }

  // Pen tip dot
  const [penX, penY] = toPx(cur.x, cur.y);
  drawGlowDot(c, penX, penY, 7.5, theme.emerald, theme.isDark);

  // Status badge
  const badgeStr = `${shapeName} · N = ${n} · ε_RMS = ${rms.toFixed(4)} (${energyPct.toFixed(1)}% energy)`;
  c.font = '600 16px "JetBrains Mono", monospace';
  const bw = c.measureText(badgeStr).width + 30;
  drawRoundRectPath(c, stage.x + 18, stage.y + 18, bw, 36, 8);
  c.fillStyle = theme.isDark ? 'rgba(8, 14, 31, 0.88)' : 'rgba(255, 255, 255, 0.92)';
  c.fill();
  c.strokeStyle = theme.emerald;
  c.lineWidth = 1.5;
  c.stroke();
  c.fillStyle = theme.text;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(badgeStr, stage.x + 33, stage.y + 36);
  c.restore();

  // Legend row
  c.font = '600 15px Inter, sans-serif';
  const fLeg = [
    { col: theme.emerald, lbl: 'Live Epicycle Trace' },
    { col: theme.amberSoft, lbl: 'Dominant Phasor c_k*' },
    { col: theme.muted, lbl: 'Target Contour (dashed)' }
  ];
  let lx = stage.x;
  for (const item of fLeg) {
    c.fillStyle = item.col;
    c.fillRect(lx, 940, 22, 5);
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(item.lbl, lx + 30, 942);
    lx += c.measureText(item.lbl).width + 64;
  }

  // TOP-RIGHT CARD: Harmonic Spectrum |c_k| Bar Chart (k = -16..+16, excl. 0)
  drawCardPanel(
    c,
    theme,
    1056,
    102,
    816,
    438,
    'Harmonic Amplitude Spectrum  |c_k|',
    `Highlighted: top ${n} AC modes`,
    theme.amber
  );

  const sRect = { x: 1144, y: 188, w: 694, h: 288 };
  const activeSet = new Set(cache.acModes.slice(0, n).map((m) => m.k));
  const kList = [];
  for (let k = -16; k <= 16; k += 1) {
    if (k !== 0) kList.push(k);
  }
  const maxMag = Math.max(0.1, ...kList.map((k) => (cache.byK.get(k)?.mag || 0)));
  const sMap = drawAxesBox(
    c,
    theme,
    sRect,
    -17,
    17,
    0,
    maxMag * 1.15,
    [-16, -8, 0, 8, 16],
    [0, Number((maxMag * 0.5).toFixed(2)), Number(maxMag.toFixed(2))],
    'Harmonic Frequency Index k  (c₀ omitted)',
    '|c_k|'
  );

  c.save();
  c.beginPath();
  c.rect(sRect.x, sRect.y, sRect.w, sRect.h);
  c.clip();
  const barW = Math.max(6, (sRect.w / 34) * 0.72);
  const pyBase = sMap.toPxY(0);
  for (const k of kList) {
    const mode = cache.byK.get(k);
    const mag = mode ? mode.mag : 0;
    const isActive = activeSet.has(k);
    const bx = sMap.toPxX(k) - barW * 0.5;
    const pyTop = sMap.toPxY(mag);
    const bh = Math.max(1, pyBase - pyTop);
    c.fillStyle = isActive
      ? (k === q.domK ? theme.amber : theme.cyan)
      : (theme.isDark ? 'rgba(100, 116, 139, 0.35)' : 'rgba(148, 163, 184, 0.45)');
    c.fillRect(bx, pyTop, barW, bh);
  }
  c.restore();

  // BOTTOM-RIGHT CARD: Exact RMS Reconstruction Error vs N
  drawCardPanel(
    c,
    theme,
    1056,
    562,
    816,
    444,
    'RMS Reconstruction Error  ε_RMS(N)',
    'Parseval exact residual',
    theme.emerald
  );

  const errRect = { x: 1144, y: 650, w: 694, h: 222 };
  const errMax = Math.max(0.15, cache.rmsByN[1] * 1.15);
  const errMap = drawAxesBox(
    c,
    theme,
    errRect,
    1,
    32,
    0,
    errMax,
    [1, 8, 16, 24, 32],
    [0, Number((errMax * 0.5).toFixed(2)), Number(errMax.toFixed(2))],
    'Retained AC Harmonics N',
    'ε_RMS'
  );

  c.save();
  c.beginPath();
  c.rect(errRect.x, errRect.y, errRect.w, errRect.h);
  c.clip();

  const errPts = [];
  for (let i = 1; i <= 32; i += 1) {
    errPts.push([errMap.toPxX(i), errMap.toPxY(cache.rmsByN[i])]);
  }
  drawGlowPath(c, errPts, theme.cyanSoft, 3.0, theme.isDark);
  // Active vertical cursor & highlighted prefix
  const pxN = errMap.toPxX(n);
  c.strokeStyle = theme.emerald;
  c.setLineDash([5, 5]);
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(pxN, errRect.y);
  c.lineTo(pxN, errRect.y + errRect.h);
  c.stroke();
  c.setLineDash([]);
  drawGlowPath(c, errPts.slice(0, n), theme.emerald, 3.4, theme.isDark);
  drawGlowDot(c, pxN, errMap.toPxY(rms), 7.5, theme.emerald, theme.isDark);
  c.restore();

  // Compact bottom readout strip
  const boxY = 930;
  const feBoxes = [
    ['Active N', `${n} / 32`, theme.cyanSoft],
    ['RMS Error', rms.toFixed(4), theme.emerald],
    ['Energy Kept', `${energyPct.toFixed(2)}%`, theme.amberSoft],
    ['Dominant k*', `k = ${q.domK >= 0 ? `+${q.domK}` : q.domK}`, theme.cyan]
  ];
  feBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 1090 + idx * 190;
    drawRoundRectPath(c, bx, boxY, 178, 52, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 12px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 12, boxY + 17);
    c.font = '700 16px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 12, boxY + 37);
  });
}

// ---------------------------------------------------------------------------
// Model 13: Lorenz Strange Attractor Chaos (Twin RK4)
// ---------------------------------------------------------------------------
function lorenzDerivs(s, sigma, rho, beta) {
  return {
    dx: sigma * (s.y - s.x),
    dy: s.x * (rho - s.z) - s.y,
    dz: s.x * s.y - beta * s.z
  };
}

function lorenzRk4Step(s, h, sigma, rho, beta) {
  const k1 = lorenzDerivs(s, sigma, rho, beta);
  const k2 = lorenzDerivs(
    { x: s.x + 0.5 * h * k1.dx, y: s.y + 0.5 * h * k1.dy, z: s.z + 0.5 * h * k1.dz },
    sigma, rho, beta
  );
  const k3 = lorenzDerivs(
    { x: s.x + 0.5 * h * k2.dx, y: s.y + 0.5 * h * k2.dy, z: s.z + 0.5 * h * k2.dz },
    sigma, rho, beta
  );
  const k4 = lorenzDerivs(
    { x: s.x + h * k3.dx, y: s.y + h * k3.dy, z: s.z + h * k3.dz },
    sigma, rho, beta
  );
  const nx = s.x + (h / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx);
  const ny = s.y + (h / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy);
  const nz = s.z + (h / 6) * (k1.dz + 2 * k2.dz + 2 * k3.dz + k4.dz);
  if (!Number.isFinite(nx) || !Number.isFinite(ny) || !Number.isFinite(nz)) {
    return { x: s.x, y: s.y, z: s.z };
  }
  return { x: nx, y: ny, z: nz };
}

function resetLorenzRun() {
  const lor = state.lorenz_attractor;
  const dx0 = Math.pow(10, lor.logDx0);
  lor.simTime = 0.0;
  lor.lastHistT = 0.0;
  lor.lastTrailT = 0.0;
  lor.a = { x: 1.0, y: 1.0, z: 20.0 };
  lor.b = { x: 1.0 + dx0, y: 1.0, z: 20.0 };
  lor.trailA = [[lor.a.x, lor.a.y, lor.a.z]];
  lor.trailB = [[lor.b.x, lor.b.y, lor.b.z]];
  const dr0 = Math.hypot(lor.a.x - lor.b.x, lor.a.y - lor.b.y, lor.a.z - lor.b.z);
  lor.history = [{ t: 0.0, dr: dr0, logDr: Math.log10(Math.max(1e-10, dr0)) }];
}

function stepLorenzAttractor(dt) {
  const lor = state.lorenz_attractor;
  const simDt = Math.min(0.05, Math.max(0.0, dt)) * 1.15;
  const hTarget = 0.005;
  const nSteps = Math.max(1, Math.ceil(simDt / hTarget));
  const h = simDt / nSteps;

  for (let i = 0; i < nSteps; i += 1) {
    lor.a = lorenzRk4Step(lor.a, h, lor.sigma, lor.rho, lor.beta);
    lor.b = lorenzRk4Step(lor.b, h, lor.sigma, lor.rho, lor.beta);
    lor.simTime += h;
  }

  if (lor.simTime - lor.lastTrailT >= 0.015) {
    lor.lastTrailT = lor.simTime;
    lor.trailA.push([lor.a.x, lor.a.y, lor.a.z]);
    lor.trailB.push([lor.b.x, lor.b.y, lor.b.z]);
    if (lor.trailA.length > 1400) lor.trailA.shift();
    if (lor.trailB.length > 1400) lor.trailB.shift();
  }

  if (lor.simTime - lor.lastHistT >= 0.05) {
    lor.lastHistT = lor.simTime;
    const dr = Math.hypot(lor.a.x - lor.b.x, lor.a.y - lor.b.y, lor.a.z - lor.b.z);
    lor.history.push({ t: lor.simTime, dr, logDr: Math.log10(Math.max(1e-10, dr)) });
    if (lor.history.length > 900) lor.history.shift();
  }

  if (lor.simTime >= lor.tMax) {
    resetLorenzRun();
  }
}

function computeLorenzMetrics() {
  const lor = state.lorenz_attractor;
  if (!lor.history.length) resetLorenzRun();
  const latest = lor.history[lor.history.length - 1];
  const dx0 = Math.pow(10, lor.logDx0);
  const logDx0 = Math.log10(dx0);

  // Linear regression on ln||dr(t)|| up to the first saturation crossing
  const lowCut = Math.max(-7.5, logDx0 + 0.15);
  const highCut = 0.75;
  const pts = [];
  for (const p of lor.history) {
    if (p.logDr > highCut) break;
    if (p.logDr >= lowCut) pts.push(p);
  }
  let lambda = null;
  let intercept = Math.log(dx0);
  let tStart = 0;
  let tEnd = 0;
  if (pts.length >= 10) {
    let sumT = 0;
    let sumY = 0;
    let sumTT = 0;
    let sumTY = 0;
    for (const p of pts) {
      const y = Math.log(Math.max(1e-10, p.dr));
      sumT += p.t;
      sumY += y;
      sumTT += p.t * p.t;
      sumTY += p.t * y;
    }
    const n = pts.length;
    const denom = n * sumTT - sumT * sumT;
    if (Math.abs(denom) > 1e-9) {
      lambda = (n * sumTY - sumT * sumY) / denom;
      intercept = (sumY - lambda * sumT) / n;
      tStart = pts[0].t;
      tEnd = pts[pts.length - 1].t;
    }
  }

  const regime = latest.dr > 8.0
    ? 'Decorrelated'
    : (latest.dr > Math.max(0.05, dx0 * 25) ? 'Butterfly Split' : 'Shadowing');

  return {
    dx0,
    logDx0,
    dr: latest.dr,
    logDr: latest.logDr,
    lambda,
    intercept,
    tStart,
    tEnd,
    regime
  };
}

function renderLorenzAttractor(c, theme) {
  const lor = state.lorenz_attractor;
  const m = computeLorenzMetrics();
  const isDark = theme.isDark;
  const colA = isDark ? theme.cyan : '#0f766e';
  const colB = isDark ? theme.amber : '#b91c1c';
  const rgbA = isDark ? '56, 189, 248' : '15, 118, 110';
  const rgbB = isDark ? '245, 158, 11' : '185, 28, 28';

  drawStudioChrome(
    c,
    theme,
    MODEL_META.lorenz_attractor.tag,
    `RK4  ‖Δr‖ = ${m.dr < 0.01 ? m.dr.toExponential(1) : m.dr.toFixed(2)}  ·  ${m.regime}`,
    `Lorenz Twin RK4 (h≤5ms) · σ=${lor.sigma.toFixed(1)} · ρ=${lor.rho.toFixed(1)} · β=${lor.beta.toFixed(3)} · Δx₀=10^(${lor.logDx0.toFixed(1)})`
  );

  // LEFT MAIN CARD: 3D Rotating Lorenz Attractor Projection
  drawCardPanel(
    c,
    theme,
    48,
    102,
    980,
    904,
    '3D Lorenz Strange Attractor  (Twin RK4)',
    `yaw φ = ${lor.yawDeg.toFixed(0)}°  ·  t = ${lor.simTime.toFixed(2)} s`,
    colA
  );

  const arena = { x: 86, y: 188, w: 904, h: 690 };
  drawRoundRectPath(c, arena.x, arena.y, arena.w, arena.h, 10);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.4;
  c.stroke();

  const cx = arena.x + arena.w * 0.5;
  const cy = arena.y + arena.h * 0.54;
  const zCenter = Math.max(12, lor.rho - 1.0);
  const yaw = (lor.yawDeg * Math.PI) / 180;
  const pitch = (22 * Math.PI) / 180;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const spanScale = 28 / Math.max(22, lor.rho * 0.96);
  const projScale = 14.4 * spanScale;
  const camDist = 92;

  const project3D = (x, y, z) => {
    const dz = z - zCenter;
    const rx = x * cosY - y * sinY;
    const ry = x * sinY + y * cosY;
    const py = dz * cosP - ry * sinP;
    const depth = ry * cosP + dz * sinP + camDist;
    const persp = camDist / Math.max(20, depth);
    return [cx + rx * projScale * persp, cy - py * projScale * persp, persp];
  };

  c.save();
  drawRoundRectPath(c, arena.x, arena.y, arena.w, arena.h, 10);
  c.clip();

  // Subtle 3D axes centered at (0, 0, zCenter)
  const axisLen = 22;
  const origin = project3D(0, 0, zCenter);
  const axesDefs = [
    { tip: project3D(axisLen, 0, zCenter), lbl: 'X' },
    { tip: project3D(0, axisLen, zCenter), lbl: 'Y' },
    { tip: project3D(0, 0, zCenter + axisLen), lbl: 'Z' }
  ];
  c.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(71, 85, 105, 0.32)';
  c.lineWidth = 1.4;
  c.setLineDash([4, 5]);
  for (const ax of axesDefs) {
    c.beginPath();
    c.moveTo(origin[0], origin[1]);
    c.lineTo(ax.tip[0], ax.tip[1]);
    c.stroke();
  }
  c.setLineDash([]);
  c.font = '700 14px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (const ax of axesDefs) {
    const vx = ax.tip[0] - origin[0];
    const vy = ax.tip[1] - origin[1];
    const vl = Math.hypot(vx, vy) || 1;
    c.fillText(ax.lbl, ax.tip[0] + (vx / vl) * 14, ax.tip[1] + (vy / vl) * 14);
  }

  // Fixed points C+ and C- when rho > 1
  if (lor.rho > 1.0) {
    const cxy = Math.sqrt(lor.beta * (lor.rho - 1.0));
    const cz = lor.rho - 1.0;
    for (const [fx, fy, fz, flbl] of [[cxy, cxy, cz, 'C⁺'], [-cxy, -cxy, cz, 'C⁻']]) {
      const p = project3D(fx, fy, fz);
      c.strokeStyle = theme.emerald;
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(p[0], p[1], 7, 0, Math.PI * 2);
      c.stroke();
      c.font = '600 13px "JetBrains Mono", monospace';
      c.fillStyle = theme.emerald;
      c.textAlign = 'left';
      c.fillText(flbl, p[0] + 10, p[1] - 8);
    }
  }

  // Draw fading 3D trajectory ribbon
  const drawLorenzTrail = (trail, rgb) => {
    const n = trail.length;
    if (n < 2) return;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const segSize = 18;
    for (let i = 1; i < n; i += segSize) {
      const end = Math.min(n - 1, i + segSize);
      const frac = end / n;
      const alpha = (0.12 + 0.85 * Math.pow(frac, 1.35)) * (isDark ? 0.92 : 0.82);
      c.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      c.lineWidth = 1.2 + frac * 2.2;
      c.beginPath();
      const p0 = project3D(trail[i - 1][0], trail[i - 1][1], trail[i - 1][2]);
      c.moveTo(p0[0], p0[1]);
      for (let j = i; j <= end; j += 1) {
        const pj = project3D(trail[j][0], trail[j][1], trail[j][2]);
        c.lineTo(pj[0], pj[1]);
      }
      c.stroke();
    }
  };

  drawLorenzTrail(lor.trailB, rgbB);
  drawLorenzTrail(lor.trailA, rgbA);

  const headA = project3D(lor.a.x, lor.a.y, lor.a.z);
  const headB = project3D(lor.b.x, lor.b.y, lor.b.z);

  // Connecting chord showing instantaneous separation Δr(t)
  if (m.dr > 0.25) {
    c.strokeStyle = isDark ? 'rgba(248, 250, 252, 0.45)' : 'rgba(15, 23, 42, 0.35)';
    c.setLineDash([5, 5]);
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(headA[0], headA[1]);
    c.lineTo(headB[0], headB[1]);
    c.stroke();
    c.setLineDash([]);
  }

  drawGlowDot(c, headB[0], headB[1], 7.5, colB, isDark);
  drawGlowDot(c, headA[0], headA[1], 8.5, colA, isDark);

  // Live divergence badge inside arena
  const drStr = m.dr < 0.01 ? m.dr.toExponential(2) : m.dr.toFixed(3);
  const badgeStr = `‖Δr(t)‖ = ${drStr}  ·  log₁₀‖Δr‖ = ${m.logDr.toFixed(2)}`;
  c.font = '600 16px "JetBrains Mono", monospace';
  const bw = c.measureText(badgeStr).width + 30;
  drawRoundRectPath(c, arena.x + 18, arena.y + 18, bw, 36, 8);
  c.fillStyle = isDark ? 'rgba(8, 14, 31, 0.88)' : 'rgba(255, 255, 255, 0.92)';
  c.fill();
  c.strokeStyle = m.dr > 8.0 ? colB : colA;
  c.lineWidth = 1.5;
  c.stroke();
  c.fillStyle = theme.text;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(badgeStr, arena.x + 33, arena.y + 36);

  // Compact live coords pill bottom-left inside arena
  const coordStr = `A: (${lor.a.x.toFixed(2)}, ${lor.a.y.toFixed(2)}, ${lor.a.z.toFixed(2)})`;
  c.font = '600 14px "JetBrains Mono", monospace';
  const cw = c.measureText(coordStr).width + 24;
  drawRoundRectPath(c, arena.x + 18, arena.y + arena.h - 48, cw, 30, 7);
  c.fillStyle = isDark ? 'rgba(8, 14, 31, 0.84)' : 'rgba(255, 255, 255, 0.90)';
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.2;
  c.stroke();
  c.fillStyle = colA;
  c.fillText(coordStr, arena.x + 30, arena.y + arena.h - 33);
  c.restore();

  // Legend below arena
  c.font = '600 15px Inter, sans-serif';
  const legItems = [
    { col: colA, lbl: `Twin A (r₀)` },
    { col: colB, lbl: `Twin B (r₀ + Δx₀ = 10^${lor.logDx0.toFixed(1)})` },
    { col: theme.emerald, lbl: 'Fixed Points C±' }
  ];
  let lx = arena.x;
  for (const item of legItems) {
    c.fillStyle = item.col;
    c.fillRect(lx, 940, 22, 5);
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(item.lbl, lx + 30, 942);
    lx += c.measureText(item.lbl).width + 64;
  }

  // TOP-RIGHT CARD: Butterfly Separation log10||Δr(t)||
  const xMax = Math.max(15, Math.ceil(lor.simTime / 5) * 5);
  const xStep = xMax <= 20 ? 5 : 10;
  const xTicks = [];
  for (let xt = 0; xt <= xMax; xt += xStep) xTicks.push(xt);

  const yMinDiv = Math.min(-4.5, Math.floor(m.logDx0 - 0.5));
  const yMaxDiv = 2.0;
  const yTicksDiv = [];
  for (let yt = Math.ceil(yMinDiv); yt <= 2; yt += 1) {
    if (yt % 2 === 0 || (yMaxDiv - yMinDiv) <= 7) yTicksDiv.push(yt);
  }

  drawCardPanel(
    c,
    theme,
    1056,
    102,
    816,
    438,
    'Butterfly Separation  log₁₀‖Δr(t)‖',
    m.lambda !== null ? `λ ≈ ${m.lambda.toFixed(2)} s⁻¹` : 'Collecting slope…',
    colB
  );

  const dRect = { x: 1144, y: 188, w: 694, h: 288 };
  const dMap = drawAxesBox(
    c,
    theme,
    dRect,
    0,
    xMax,
    yMinDiv,
    yMaxDiv,
    xTicks,
    yTicksDiv,
    'Time t (s)',
    'log₁₀‖Δr(t)‖'
  );

  c.save();
  c.beginPath();
  c.rect(dRect.x, dRect.y, dRect.w, dRect.h);
  c.clip();

  // Reference lines: initial separation and saturation scale
  c.strokeStyle = theme.muted;
  c.setLineDash([6, 6]);
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(dRect.x, dMap.toPxY(m.logDx0));
  c.lineTo(dRect.x + dRect.w, dMap.toPxY(m.logDx0));
  c.moveTo(dRect.x, dMap.toPxY(1.4));
  c.lineTo(dRect.x + dRect.w, dMap.toPxY(1.4));
  c.stroke();
  c.setLineDash([]);

  const divPts = lor.history.map((p) => [
    dMap.toPxX(p.t),
    dMap.toPxY(Math.max(yMinDiv + 0.05, Math.min(yMaxDiv - 0.05, p.logDr)))
  ]);
  drawGlowPath(c, divPts, colB, 3.2, isDark);
  if (divPts.length) {
    const lastPt = divPts[divPts.length - 1];
    drawGlowDot(c, lastPt[0], lastPt[1], 6.5, colB, isDark);
  }

  // Fitted Lyapunov slope in log10 space
  if (m.lambda !== null && m.tEnd > m.tStart + 0.8) {
    const y0Fit = (m.intercept + m.lambda * m.tStart) / Math.LN10;
    const y1Fit = (m.intercept + m.lambda * m.tEnd) / Math.LN10;
    drawGlowPath(
      c,
      [[dMap.toPxX(m.tStart), dMap.toPxY(y0Fit)], [dMap.toPxX(m.tEnd), dMap.toPxY(y1Fit)]],
      theme.emerald,
      2.6,
      false,
      true
    );
  }

  c.font = '600 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'right';
  c.fillText('Attractor diameter ≈ 25', dRect.x + dRect.w - 10, dMap.toPxY(1.4) - 12);
  c.fillText(`Δx₀ = 10^${lor.logDx0.toFixed(1)}`, dRect.x + dRect.w - 10, dMap.toPxY(m.logDx0) + 14);
  c.restore();

  // BOTTOM-RIGHT CARD: (x, z) Phase Projection & State Coords
  drawCardPanel(
    c,
    theme,
    1056,
    562,
    816,
    444,
    'Butterfly Wings  (x, z) Phase Slice',
    `σ=${lor.sigma.toFixed(1)} · ρ=${lor.rho.toFixed(1)} · β=${lor.beta.toFixed(3)}`,
    theme.emerald
  );

  const zLim = Math.max(52, Math.ceil((lor.rho * 1.95) / 10) * 10);
  const xLim = Math.max(24, Math.ceil((lor.rho * 0.92) / 5) * 5);
  const pRect = { x: 1144, y: 650, w: 694, h: 222 };
  const pMap = drawAxesBox(
    c,
    theme,
    pRect,
    -xLim,
    xLim,
    0,
    zLim,
    [-Math.round(xLim), -Math.round(xLim / 2), 0, Math.round(xLim / 2), Math.round(xLim)],
    [0, Math.round(zLim / 2), Math.round(zLim)],
    'State x',
    'State z'
  );

  c.save();
  c.beginPath();
  c.rect(pRect.x, pRect.y, pRect.w, pRect.h);
  c.clip();
  const tailSliceA = lor.trailA.slice(-520).map((p) => [pMap.toPxX(p[0]), pMap.toPxY(p[2])]);
  const tailSliceB = lor.trailB.slice(-520).map((p) => [pMap.toPxX(p[0]), pMap.toPxY(p[2])]);
  drawGlowPath(c, tailSliceB, colB, 2.0, false);
  drawGlowPath(c, tailSliceA, colA, 2.3, isDark);
  drawGlowDot(c, pMap.toPxX(lor.b.x), pMap.toPxY(lor.b.z), 5.0, colB, isDark);
  drawGlowDot(c, pMap.toPxX(lor.a.x), pMap.toPxY(lor.a.z), 5.5, colA, isDark);
  c.restore();

  // Compact bottom readout strip
  const boxY = 930;
  const lorBoxes = [
    ['Coord x, y (A)', `${lor.a.x.toFixed(1)}, ${lor.a.y.toFixed(1)}`, colA],
    ['Height z (A)', `${lor.a.z.toFixed(2)}`, theme.cyanSoft],
    ['Sep ‖Δr(t)‖', drStr, colB],
    ['Lyapunov λ', m.lambda !== null ? `${m.lambda.toFixed(2)} s⁻¹` : '—', theme.emerald]
  ];
  lorBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 1090 + idx * 190;
    drawRoundRectPath(c, bx, boxY, 178, 52, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 12px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 12, boxY + 17);
    c.font = '700 16px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 12, boxY + 37);
  });
}

// ---------------------------------------------------------------------------
// Model 14: 2D Double-Slit Optical & Quantum Wave Interference
// ---------------------------------------------------------------------------
function wavelengthToRgb(nm) {
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / (440 - 380);
    b = 1.0;
  } else if (nm >= 440 && nm < 490) {
    g = (nm - 440) / (490 - 440);
    b = 1.0;
  } else if (nm >= 490 && nm < 510) {
    g = 1.0;
    b = -(nm - 510) / (510 - 490);
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / (580 - 510);
    g = 1.0;
  } else if (nm >= 580 && nm < 645) {
    r = 1.0;
    g = -(nm - 645) / (645 - 580);
  } else if (nm >= 645 && nm <= 780) {
    r = 1.0;
  }
  let factor = 1.0;
  if (nm >= 380 && nm < 420) factor = 0.35 + (0.65 * (nm - 380)) / (420 - 380);
  else if (nm >= 650 && nm <= 780) factor = 0.35 + (0.65 * (780 - nm)) / (780 - 650);
  const clampByte = (v) => Math.max(0, Math.min(255, Math.round(255 * Math.pow(Math.max(0, v * factor), 0.8))));
  return [clampByte(r), clampByte(g), clampByte(b)];
}

function computeWaveInterferenceMetrics() {
  const wi = state.wave_interference;
  const lambdaM = wi.lambdaNm * 1e-9;
  const dM = wi.dUm * 1e-6;
  const LM = wi.LCm * 1e-2;
  const aUm = Math.min(14, wi.dUm * 0.35);
  const aM = aUm * 1e-6;
  const dyMm = ((lambdaM * LM) / dM) * 1e3; // exact fringe spacing Δy = λL/d in mm
  const yDiffMm = ((lambdaM * LM) / aM) * 1e3; // first single-slit diffraction minimum in mm
  const V = Math.max(0, Math.min(1, wi.visibility));
  const regime = V >= 0.9 ? 'Pure Wave' : (V <= 0.1 ? 'Which-Path' : 'Partial Decoherence');
  return {
    lambdaNm: wi.lambdaNm,
    dUm: wi.dUm,
    LCm: wi.LCm,
    aUm,
    V,
    dyMm,
    yDiffMm,
    regime
  };
}

function evalDoubleSlitIntensity(yMm, metrics) {
  const yM = yMm * 1e-3;
  const lambdaM = metrics.lambdaNm * 1e-9;
  const dM = metrics.dUm * 1e-6;
  const aM = metrics.aUm * 1e-6;
  const LM = metrics.LCm * 1e-2;
  const beta = (Math.PI * aM * yM) / (lambdaM * LM);
  const sinc = Math.abs(beta) < 1e-6 ? 1.0 : Math.sin(beta) / beta;
  const env = sinc * sinc;
  const phi = (Math.PI * dM * yM) / (lambdaM * LM);
  const interference = 0.5 * (1.0 + metrics.V * Math.cos(2.0 * phi));
  return {
    intensity: env * interference,
    envelope: env
  };
}

function renderWaveInterference(c, theme) {
  const wi = state.wave_interference;
  const m = computeWaveInterferenceMetrics();
  const isDark = theme.isDark;
  const [sr, sg, sb] = wavelengthToRgb(m.lambdaNm);
  // Darken spectral color slightly in Lecture Paper for strong legibility
  const pr = isDark ? sr : Math.max(15, Math.round(sr * 0.72));
  const pg = isDark ? sg : Math.max(15, Math.round(sg * 0.72));
  const pb = isDark ? sb : Math.max(15, Math.round(sb * 0.72));
  const specColor = `rgb(${pr}, ${pg}, ${pb})`;

  drawStudioChrome(
    c,
    theme,
    MODEL_META.wave_interference.tag,
    `Δy = ${m.dyMm.toFixed(2)} mm  ·  V = ${m.V.toFixed(2)}`,
    `Double-Slit Optics · λ=${m.lambdaNm} nm · d=${m.dUm} μm · L=${m.LCm} cm · Δy = λL/d = ${m.dyMm.toFixed(3)} mm`
  );

  // LEFT MAIN CARD: 2D Coherent Wave Field
  drawCardPanel(
    c,
    theme,
    48,
    102,
    980,
    904,
    '2D Coherent Wave Field  (Double-Slit Optics)',
    `λ = ${m.lambdaNm} nm · d = ${m.dUm} μm · L = ${m.LCm} cm`,
    specColor
  );

  const arena = { x: 86, y: 188, w: 904, h: 690 };
  drawRoundRectPath(c, arena.x, arena.y, arena.w, arena.h, 10);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.4;
  c.stroke();

  // Compute offscreen 2D wave field heatmap at 240x180 for silky 60fps rendering
  const FW = 240;
  const FH = 180;
  if (!wi.fieldCanvas) {
    wi.fieldCanvas = document.createElement('canvas');
    wi.fieldCanvas.width = FW;
    wi.fieldCanvas.height = FH;
    wi.fieldCtx = wi.fieldCanvas.getContext('2d');
    wi.fieldImg = wi.fieldCtx.createImageData(FW, FH);
  }
  const imgData = wi.fieldImg.data;
  const barrierX = 0.14;
  const yScreenMaxMm = 40.0;
  // Map physical slit separation visually so changes in d are immediately clear
  const slitSepNorm = Math.max(0.08, Math.min(0.46, 0.08 + ((m.dUm - 20) / 180) * 0.36));
  const slitY1 = 0.5 - slitSepNorm * 0.5;
  const slitY2 = 0.5 + slitSepNorm * 0.5;
  // Visual wavenumber scaled inversely with wavelength so red waves are wider than violet
  const kVis = (2 * Math.PI * 10.5 * 532) / m.lambdaNm;
  const bgR = isDark ? 7 : 248;
  const bgG = isDark ? 13 : 246;
  const bgB = isDark ? 31 : 239;

  for (let py = 0; py < FH; py += 1) {
    const ny = py / (FH - 1);
    const dy1 = ny - slitY1;
    const dy2 = ny - slitY2;
    const yMm = (0.5 - ny) * 2.0 * yScreenMaxMm;
    const yM = yMm * 1e-3;
    const aM = m.aUm * 1e-6;
    const beta = (Math.PI * aM * yM) / (m.lambdaNm * 1e-9 * m.LCm * 1e-2);
    const sinc = Math.abs(beta) < 1e-6 ? 1.0 : Math.sin(beta) / beta;
    const env = Math.max(0.18, Math.abs(sinc));

    for (let px = 0; px < FW; px += 1) {
      const nx = px / (FW - 1);
      const idx = (py * FW + px) * 4;

      let intensity = 0.0;
      if (nx < barrierX) {
        // Incoming coherent plane wave
        const w = Math.cos(kVis * nx - wi.phase);
        intensity = 0.25 + 0.55 * (0.5 + 0.5 * w);
      } else {
        const dx = nx - barrierX;
        const r1 = Math.hypot(dx, dy1);
        const r2 = Math.hypot(dx, dy2);
        const falloff = 1.0 / (0.62 + 1.15 * Math.max(r1, r2));

        // Exact far-field phase matches the detector strip at nx = 1.0
        const avgR = 0.5 * (r1 + r2);
        const propFrac = Math.min(1.0, dx / (1.0 - barrierX));
        const farPhi = (2.0 * Math.PI * yMm) / Math.max(2.0, m.dyMm);
        const geomPhi = kVis * (r2 - r1);
        const deltaPhi = (1.0 - propFrac) * geomPhi + propFrac * farPhi;
        const w1 = Math.cos(kVis * avgR - wi.phase + 0.5 * deltaPhi);
        const w2 = Math.cos(kVis * avgR - wi.phase - 0.5 * deltaPhi);

        // Coherent superposition vs. incoherent classical sum controlled by V
        const cohAmp = 0.5 * (w1 + w2);
        const cohField = 0.5 + 0.5 * cohAmp;
        const cohEnergy = Math.pow(cohField, 1.35);
        const incField = 0.5 * (0.5 + 0.5 * w1) + 0.5 * (0.5 + 0.5 * w2);
        const waveVal = m.V * cohEnergy + (1.0 - m.V) * incField;

        // Add subtle stationary interference fringe envelope glow across propagation zone
        const fringeEnv = 0.5 * (1.0 + m.V * Math.cos(deltaPhi));
        intensity = Math.min(1.0, (0.62 * waveVal + 0.38 * fringeEnv) * falloff * 1.55 * env);
      }

      const mix = Math.max(0, Math.min(1, intensity));
      if (isDark) {
        imgData[idx] = Math.round(bgR + (sr - bgR) * mix * 0.96);
        imgData[idx + 1] = Math.round(bgG + (sg - bgG) * mix * 0.96);
        imgData[idx + 2] = Math.round(bgB + (sb - bgB) * mix * 0.96);
      } else {
        // High-contrast ink wash on Lecture Paper
        const ink = Math.pow(mix, 1.25) * 0.86;
        imgData[idx] = Math.round(bgR + (pr - bgR) * ink);
        imgData[idx + 1] = Math.round(bgG + (pg - bgG) * ink);
        imgData[idx + 2] = Math.round(bgB + (pb - bgB) * ink);
      }
      imgData[idx + 3] = 255;
    }
  }
  wi.fieldCtx.putImageData(wi.fieldImg, 0, 0);

  c.save();
  drawRoundRectPath(c, arena.x, arena.y, arena.w, arena.h, 10);
  c.clip();

  const fieldW = arena.w - 34;
  c.imageSmoothingEnabled = true;
  c.drawImage(wi.fieldCanvas, arena.x, arena.y, fieldW, arena.h);

  // Solid double-slit barrier wall with glowing slit apertures
  const bxPx = arena.x + fieldW * barrierX;
  const slitPx1 = arena.y + slitY1 * arena.h;
  const slitPx2 = arena.y + slitY2 * arena.h;
  const slitGapH = Math.max(10, (m.aUm / 14) * 18);
  const wallW = 14;
  c.fillStyle = isDark ? '#0f172a' : '#1e293b';
  c.fillRect(bxPx - wallW / 2, arena.y, wallW, Math.max(0, slitPx1 - slitGapH / 2 - arena.y));
  c.fillRect(bxPx - wallW / 2, slitPx1 + slitGapH / 2, wallW, Math.max(0, slitPx2 - slitGapH / 2 - (slitPx1 + slitGapH / 2)));
  c.fillRect(bxPx - wallW / 2, slitPx2 + slitGapH / 2, wallW, Math.max(0, arena.y + arena.h - (slitPx2 + slitGapH / 2)));

  c.strokeStyle = specColor;
  c.lineWidth = 2;
  c.strokeRect(bxPx - wallW / 2, slitPx1 - slitGapH / 2, wallW, slitGapH);
  c.strokeRect(bxPx - wallW / 2, slitPx2 - slitGapH / 2, wallW, slitGapH);

  // Right-edge detector intensity bar aligned with field y
  const detX = arena.x + fieldW;
  for (let row = 0; row < arena.h; row += 2) {
    const ny = row / arena.h;
    const yMm = (0.5 - ny) * 2.0 * yScreenMaxMm;
    const { intensity } = evalDoubleSlitIntensity(yMm, m);
    const bright = Math.max(0, Math.min(1, intensity));
    if (isDark) {
      c.fillStyle = `rgb(${Math.round(8 + sr * bright)}, ${Math.round(12 + sg * bright)}, ${Math.round(24 + sb * bright)})`;
    } else {
      c.fillStyle = `rgb(${Math.round(248 - (248 - pr) * bright)}, ${Math.round(246 - (246 - pg) * bright)}, ${Math.round(239 - (239 - pb) * bright)})`;
    }
    c.fillRect(detX, arena.y + row, 34, 2);
  }
  c.strokeStyle = theme.border;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(detX, arena.y);
  c.lineTo(detX, arena.y + arena.h);
  c.stroke();

  // Slit separation bracket annotation on the barrier
  c.font = '700 13px "JetBrains Mono", monospace';
  c.fillStyle = isDark ? '#f8fafc' : '#0f172a';
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  c.fillText(`d = ${m.dUm} μm`, bxPx - 16, arena.y + arena.h * 0.5);

  // Top-left status pill inside arena
  const badgeStr = `Δy = λL/d = ${m.dyMm.toFixed(2)} mm  ·  V = ${m.V.toFixed(2)} (${m.regime})`;
  c.font = '600 16px "JetBrains Mono", monospace';
  const bw = c.measureText(badgeStr).width + 30;
  drawRoundRectPath(c, arena.x + 18, arena.y + 18, bw, 36, 8);
  c.fillStyle = isDark ? 'rgba(8, 14, 31, 0.88)' : 'rgba(255, 255, 255, 0.92)';
  c.fill();
  c.strokeStyle = specColor;
  c.lineWidth = 1.5;
  c.stroke();
  c.fillStyle = theme.text;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(badgeStr, arena.x + 33, arena.y + 36);
  c.restore();

  // Legend below arena
  c.font = '600 15px Inter, sans-serif';
  const legItems = [
    { col: specColor, lbl: `Wavefront (λ = ${m.lambdaNm} nm)` },
    { col: theme.amber, lbl: 'Single-Slit Envelope' },
    { col: isDark ? '#f8fafc' : '#1e293b', lbl: 'Double-Slit Barrier' }
  ];
  let lx = arena.x;
  for (const item of legItems) {
    c.fillStyle = item.col;
    c.fillRect(lx, 940, 22, 5);
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(item.lbl, lx + 30, 942);
    lx += c.measureText(item.lbl).width + 64;
  }

  // TOP-RIGHT CARD: Detector Screen Intensity Profile I(y)/I0
  drawCardPanel(
    c,
    theme,
    1056,
    102,
    816,
    438,
    'Detector Screen Intensity  I(y) / I₀',
    `Δy = ${m.dyMm.toFixed(2)} mm`,
    specColor
  );

  const iRect = { x: 1144, y: 188, w: 694, h: 288 };
  const iMap = drawAxesBox(
    c,
    theme,
    iRect,
    -yScreenMaxMm,
    yScreenMaxMm,
    0,
    1.1,
    [-40, -20, 0, 20, 40],
    [0, 0.5, 1.0],
    'Detector Position y (mm)',
    'I(y) / I₀'
  );

  c.save();
  c.beginPath();
  c.rect(iRect.x, iRect.y, iRect.w, iRect.h);
  c.clip();

  const N = 320;
  const intPts = [];
  const envPts = [];
  for (let i = 0; i <= N; i += 1) {
    const yMm = -yScreenMaxMm + (2 * yScreenMaxMm * i) / N;
    const { intensity, envelope } = evalDoubleSlitIntensity(yMm, m);
    intPts.push([iMap.toPxX(yMm), iMap.toPxY(intensity)]);
    envPts.push([iMap.toPxX(yMm), iMap.toPxY(envelope)]);
  }

  // Spectral fill under I(y) curve
  c.beginPath();
  c.moveTo(iMap.toPxX(-yScreenMaxMm), iMap.toPxY(0));
  for (const pt of intPts) c.lineTo(pt[0], pt[1]);
  c.lineTo(iMap.toPxX(yScreenMaxMm), iMap.toPxY(0));
  c.closePath();
  c.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${isDark ? 0.24 : 0.16})`;
  c.fill();

  drawGlowPath(c, envPts, theme.amber, 2.2, false, true);
  drawGlowPath(c, intPts, specColor, 3.0, isDark);

  // Δy bracket between m=0 and m=+1 fringe if it fits inside screen
  if (m.dyMm <= yScreenMaxMm * 0.92 && m.V > 0.05) {
    const x0 = iMap.toPxX(0);
    const x1 = iMap.toPxX(m.dyMm);
    const by = iMap.toPxY(1.03);
    c.strokeStyle = theme.emerald;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x0, by + 6);
    c.lineTo(x0, by);
    c.lineTo(x1, by);
    c.lineTo(x1, by + 6);
    c.stroke();
    c.font = '700 13px "JetBrains Mono", monospace';
    c.fillStyle = theme.emerald;
    c.textAlign = 'center';
    c.textBaseline = 'bottom';
    c.fillText(`Δy=${m.dyMm.toFixed(1)}mm`, (x0 + x1) * 0.5, by - 2);
  }
  c.restore();

  // BOTTOM-RIGHT CARD: Synthetic Screen Strip & Visibility Gauge
  drawCardPanel(
    c,
    theme,
    1056,
    562,
    816,
    444,
    'Synthetic Detector Strip & Decoherence',
    `V = ${m.V.toFixed(2)} (${m.regime})`,
    theme.amber
  );

  const stripX = 1096;
  const stripY = 666;
  const stripW = 736;
  const stripH = 112;
  drawRoundRectPath(c, stripX, stripY, stripW, stripH, 10);
  c.save();
  c.clip();
  for (let col = 0; col < stripW; col += 2) {
    const yMm = -yScreenMaxMm + (2 * yScreenMaxMm * col) / stripW;
    const { intensity } = evalDoubleSlitIntensity(yMm, m);
    const b = Math.max(0, Math.min(1, intensity));
    if (isDark) {
      c.fillStyle = `rgb(${Math.round(5 + sr * b)}, ${Math.round(9 + sg * b)}, ${Math.round(20 + sb * b)})`;
    } else {
      c.fillStyle = `rgb(${Math.round(250 - (250 - pr) * b)}, ${Math.round(247 - (247 - pg) * b)}, ${Math.round(240 - (240 - pb) * b)})`;
    }
    c.fillRect(stripX + col, stripY, 2, stripH);
  }
  c.restore();
  drawRoundRectPath(c, stripX, stripY, stripW, stripH, 10);
  c.strokeStyle = theme.border;
  c.lineWidth = 1.6;
  c.stroke();

  c.font = '500 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'left';
  c.textBaseline = 'top';
  c.fillText('−40 mm', stripX, stripY + stripH + 8);
  c.textAlign = 'center';
  c.fillText('0 mm (Central Max)', stripX + stripW * 0.5, stripY + stripH + 8);
  c.textAlign = 'right';
  c.fillText('+40 mm', stripX + stripW, stripY + stripH + 8);

  // Coherent vs Which-Path Visibility Bar
  const barY = 824;
  const barH = 26;
  c.font = '600 14px Inter, sans-serif';
  c.fillStyle = theme.text;
  c.textAlign = 'left';
  c.textBaseline = 'bottom';
  c.fillText(`Coherent Wave (${Math.round(m.V * 100)}%)  vs.  Which-Path Decoherence (${Math.round((1 - m.V) * 100)}%)`, stripX, barY - 6);

  drawRoundRectPath(c, stripX, barY, stripW, barH, 6);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.save();
  drawRoundRectPath(c, stripX, barY, stripW, barH, 6);
  c.clip();
  c.fillStyle = specColor;
  c.fillRect(stripX, barY, stripW * m.V, barH);
  c.fillStyle = theme.amber;
  c.globalAlpha = 0.72;
  c.fillRect(stripX + stripW * m.V, barY, stripW * (1 - m.V), barH);
  c.restore();
  drawRoundRectPath(c, stripX, barY, stripW, barH, 6);
  c.strokeStyle = theme.border;
  c.lineWidth = 1.2;
  c.stroke();

  c.font = '500 14px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('I(y) = I₀ · sinc²(πay / λL) · [1 + V · cos(2πdy / λL)] / 2', stripX + stripW * 0.5, 886);

  // Compact bottom readout strip
  const boxY = 930;
  const wiBoxes = [
    ['Fringe Δy', `${m.dyMm.toFixed(2)} mm`, theme.emerald],
    ['Wavelength λ', `${m.lambdaNm} nm`, specColor],
    ['Visibility V', `${m.V.toFixed(2)}`, theme.amberSoft],
    ['Diff Min y₁', `${m.yDiffMm.toFixed(1)} mm`, theme.cyanSoft]
  ];
  wiBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 1090 + idx * 190;
    drawRoundRectPath(c, bx, boxY, 178, 52, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 12px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 12, boxY + 17);
    c.font = '700 16px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 12, boxY + 37);
  });
}

// ---------------------------------------------------------------------------
// Model 15: Schwarzschild Gravitational Lensing & Photon Sphere
// ---------------------------------------------------------------------------
function getBhStars() {
  const bh = state.black_hole_lensing;
  if (bh.stars) return bh.stars;
  let seed = 133742;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < 160; i += 1) {
    stars.push({
      x: rand(),
      y: rand(),
      r: 0.8 + rand() * 1.9,
      a: 0.25 + rand() * 0.72,
      hue: rand() > 0.78 ? 'warm' : (rand() > 0.45 ? 'cool' : 'white')
    });
  }
  bh.stars = stars;
  return stars;
}

function integrateSchwarzschildRay(bSigned, rs, rMax = 15.0, maxSteps = 2600) {
  const sign = bSigned >= 0 ? 1 : -1;
  const bAbs = Math.abs(bSigned);
  if (bAbs < 0.04) {
    return {
      b: bSigned,
      captured: true,
      deflection: null,
      minR: rs,
      pts: [[-rMax, bSigned], [-rs, bSigned]]
    };
  }

  let phi = Math.PI;
  let u = 0.0;
  let w = -1.0 / bAbs; // du/dphi at u=0 for decreasing phi (left -> right)
  let captured = false;
  let deflection = null;
  let maxU = 0.0;
  const uHorizon = 1.0 / rs;
  const pts = [];
  let lastX = 1e9;
  let lastY = 1e9;

  for (let i = 0; i < maxSteps; i += 1) {
    const h = Math.max(0.0022, Math.min(0.028, 0.022 / (1.0 + 2.4 * rs * u * u)));
    const dphi = -h;

    const k1u = w;
    const k1w = 1.5 * rs * u * u - u;

    const u2 = u + 0.5 * dphi * k1u;
    const w2 = w + 0.5 * dphi * k1w;
    const k2u = w2;
    const k2w = 1.5 * rs * u2 * u2 - u2;

    const u3 = u + 0.5 * dphi * k2u;
    const w3 = w + 0.5 * dphi * k2w;
    const k3u = w3;
    const k3w = 1.5 * rs * u3 * u3 - u3;

    const u4 = u + dphi * k3u;
    const w4 = w + dphi * k3w;
    const k4u = w4;
    const k4w = 1.5 * rs * u4 * u4 - u4;

    const uNext = u + (dphi / 6.0) * (k1u + 2.0 * k2u + 2.0 * k3u + k4u);
    const wNext = w + (dphi / 6.0) * (k1w + 2.0 * k2w + 2.0 * k3w + k4w);
    const phiNext = phi + dphi;

    if (uNext > maxU) maxU = uNext;

    if (uNext >= uHorizon) {
      const denom = uNext - u;
      const frac = denom > 1e-12 ? Math.max(0, Math.min(1, (uHorizon - u) / denom)) : 1;
      const phiHit = phi + frac * dphi;
      pts.push([rs * Math.cos(phiHit), sign * rs * Math.sin(phiHit)]);
      captured = true;
      break;
    }

    if (uNext <= 0.0 && i > 2) {
      const denom = u - uNext;
      const frac = denom > 1e-12 ? Math.max(0, Math.min(1, u / denom)) : 0;
      const phiExit = phi + frac * dphi;
      deflection = -phiExit;
      // Extend straight along outgoing asymptote so the ray cleanly leaves the frame
      const exitDirX = Math.cos(phiExit);
      const exitDirY = sign * Math.sin(phiExit);
      if (pts.length > 0) {
        pts.push([rMax * exitDirX, rMax * exitDirY]);
      }
      break;
    }

    u = uNext;
    w = wNext;
    phi = phiNext;

    if (u > 1e-6) {
      const r = 1.0 / u;
      if (r <= rMax) {
        const rx = r * Math.cos(phi);
        const ry = sign * r * Math.sin(phi);
        if (Math.hypot(rx - lastX, ry - lastY) >= 0.09 || i < 4) {
          pts.push([rx, ry]);
          lastX = rx;
          lastY = ry;
        }
      }
    }
  }

  return {
    b: bSigned,
    captured,
    deflection,
    minR: maxU > 1e-6 ? 1.0 / maxU : Infinity,
    pts
  };
}

function getBlackHoleCache() {
  const bh = state.black_hole_lensing;
  const rs = bh.rs;
  const ys = bh.ys;
  const key = `${rs.toFixed(3)}|${ys.toFixed(3)}`;
  if (bh.cacheKey === key && bh.cache) return bh.cache;

  const rPh = 1.5 * rs;
  const bCrit = (1.5 * Math.sqrt(3.0)) * rs; // (3*sqrt(3)/2) * r_s ≈ 2.598 r_s
  const probeSign = ys >= 0 ? 1 : -1;
  const bProbeAbs = bCrit + 0.35 + Math.abs(ys) * 1.45;
  const bProbe = probeSign * bProbeAbs;

  // Curated ray bundle: outer rays, strongly bent rays hugging ±b_c, and captured rays inside ±b_c
  const offsets = [
    -6.8, -5.8, -4.9, -4.1, -3.45,
    -(bCrit + 0.42), -(bCrit + 0.14), -(bCrit + 0.03),
    -(bCrit - 0.12), -(bCrit - 0.65), -(bCrit - 1.35), -0.55,
    0.55, bCrit - 1.35, bCrit - 0.65, bCrit - 0.12,
    bCrit + 0.03, bCrit + 0.14, bCrit + 0.42,
    3.45, 4.1, 4.9, 5.8, 6.8
  ];
  const seen = new Set();
  const rays = [];
  for (const bVal of offsets) {
    if (Math.abs(bVal) < 0.08 || Math.abs(bVal) > 7.6) continue;
    const tag = bVal.toFixed(2);
    if (seen.has(tag)) continue;
    seen.add(tag);
    rays.push(integrateSchwarzschildRay(bVal, rs, 14.5));
  }

  const probeRay = integrateSchwarzschildRay(bProbe, rs, 14.5);
  const weakDeflRad = (2.0 * rs) / bProbeAbs;
  const exactDeflRad = probeRay.deflection !== null ? probeRay.deflection : weakDeflRad;

  // Precompute deflection curve Δφ(b) for b > b_c
  const deflCurve = [];
  for (let i = 0; i <= 56; i += 1) {
    const frac = i / 56;
    const bSample = bCrit * (1.015 + Math.pow(frac, 1.85) * 3.8);
    const res = integrateSchwarzschildRay(bSample, rs, 20.0, 2600);
    if (!res.captured && res.deflection !== null && Number.isFinite(res.deflection)) {
      deflCurve.push({
        b: bSample,
        exact: res.deflection,
        weak: (2.0 * rs) / bSample
      });
    }
  }

  const cache = {
    rs,
    ys,
    rPh,
    bCrit,
    bProbe,
    bProbeAbs,
    rays,
    probeRay,
    exactDeflRad,
    weakDeflRad,
    deflCurve
  };
  bh.cacheKey = key;
  bh.cache = cache;
  return cache;
}

function drawBhAccretionHalo(c, cx, cy, rsPx, tiltDeg, glow, isDark, layer) {
  const tiltRad = (tiltDeg * Math.PI) / 180;
  const diskOuter = rsPx * 4.4;
  const diskInner = rsPx * 1.65;
  const squashY = Math.max(0.11, Math.sin(tiltRad) * 0.72 + 0.08);
  const primary = isDark ? '245, 158, 11' : '180, 83, 9';
  const hot = isDark ? '254, 240, 138' : '217, 119, 6';

  c.save();
  if (layer === 'back') {
    // Upper/lower Einstein-warped secondary lensed arcs visible above & below the shadow
    const lensStrength = Math.max(0.18, Math.cos(tiltRad * 0.85)) * glow;
    for (let k = 0; k < 2; k += 1) {
      const signY = k === 0 ? -1 : 1;
      const archRad = rsPx * (1.58 + (k === 0 ? 0.16 : 0.04));
      const archScaleY = 0.74 + Math.cos(tiltRad) * 0.28;
      c.save();
      c.translate(cx, cy);
      c.scale(1, signY * archScaleY);
      const grad = c.createRadialGradient(0, 0, archRad * 0.86, 0, 0, archRad * 1.55);
      grad.addColorStop(0, `rgba(${hot}, ${0.05 * lensStrength})`);
      grad.addColorStop(0.35, `rgba(${primary}, ${(isDark ? 0.65 : 0.42) * lensStrength})`);
      grad.addColorStop(1, `rgba(${primary}, 0)`);
      c.fillStyle = grad;
      c.beginPath();
      c.arc(0, 0, archRad * 1.55, Math.PI, 0, false);
      c.arc(0, 0, archRad * 0.86, 0, Math.PI, true);
      c.closePath();
      c.fill();
      c.restore();
    }

    // Back half of the tilted accretion disk (drawn behind event horizon)
    c.save();
    c.translate(cx, cy);
    c.rotate(-0.18);
    c.scale(1, squashY);
    const grad = c.createRadialGradient(0, 0, diskInner, 0, 0, diskOuter);
    grad.addColorStop(0, `rgba(${hot}, ${0.85 * glow})`);
    grad.addColorStop(0.28, `rgba(${primary}, ${(isDark ? 0.72 : 0.50) * glow})`);
    grad.addColorStop(0.7, `rgba(234, 88, 12, ${(isDark ? 0.28 : 0.22) * glow})`);
    grad.addColorStop(1, 'rgba(234, 88, 12, 0)');
    c.fillStyle = grad;
    c.beginPath();
    c.arc(0, 0, diskOuter, Math.PI, 0, false);
    c.arc(0, 0, diskInner, 0, Math.PI, true);
    c.closePath();
    c.fill();
    c.restore();
  } else {
    // Front half of the tilted accretion disk (passes in front of event horizon)
    c.save();
    c.translate(cx, cy);
    c.rotate(-0.18);
    c.scale(1, squashY);
    const grad = c.createRadialGradient(0, 0, diskInner, 0, 0, diskOuter);
    grad.addColorStop(0, `rgba(${hot}, ${0.95 * glow})`);
    grad.addColorStop(0.26, `rgba(${primary}, ${(isDark ? 0.82 : 0.58) * glow})`);
    grad.addColorStop(0.68, `rgba(234, 88, 12, ${(isDark ? 0.34 : 0.24) * glow})`);
    grad.addColorStop(1, 'rgba(234, 88, 12, 0)');
    c.fillStyle = grad;
    c.beginPath();
    c.arc(0, 0, diskOuter, 0, Math.PI, false);
    c.arc(0, 0, diskInner, Math.PI, 0, true);
    c.closePath();
    c.fill();
    c.restore();
  }
  c.restore();
}

function renderBlackHoleLensing(c, theme) {
  const bh = state.black_hole_lensing;
  const cache = getBlackHoleCache();
  const isDark = theme.isDark;
  const { rs, rPh, bCrit, bProbeAbs, exactDeflRad, weakDeflRad } = cache;
  const exactDeg = (exactDeflRad * 180) / Math.PI;
  const weakDeg = (weakDeflRad * 180) / Math.PI;

  drawStudioChrome(
    c,
    theme,
    MODEL_META.black_hole_lensing.tag,
    `r_ph = ${rPh.toFixed(2)}  ·  b_c = ${bCrit.toFixed(2)}  ·  Δφ = ${exactDeg.toFixed(1)}°`,
    `Schwarzschild Binet Null Geodesic · u″ + u = (3/2)r_s u² · r_ph = 1.5 r_s · b_c = (3√3/2)r_s ≈ ${bCrit.toFixed(3)} · Δφ_weak = 2r_s/b`
  );

  // LEFT MAIN CARD: Relativistic Null-Geodesic Ray Bundle
  drawCardPanel(
    c,
    theme,
    48,
    102,
    1016,
    904,
    'Null-Geodesic Ray Bundle  (RK4 Binet Solver)',
    `r_s = ${rs.toFixed(2)} · b_c = ${bCrit.toFixed(3)} · tilt = ${Math.round(bh.tiltDeg)}°`,
    theme.amber
  );

  const arena = { x: 80, y: 184, w: 952, h: 742 };
  const cx = arena.x + arena.w * 0.5;
  const cy = arena.y + arena.h * 0.5;
  const worldHalfX = 9.4;
  const scale = arena.w / (2.0 * worldHalfX);
  const toPx = (wx, wy) => [cx + wx * scale, cy - wy * scale];

  c.save();
  drawRoundRectPath(c, arena.x, arena.y, arena.w, arena.h, 12);
  c.fillStyle = isDark ? '#030612' : '#f7f3e8';
  c.fill();
  c.clip();

  // Background coordinate grid / starfield
  const stars = getBhStars();
  if (isDark) {
    for (const s of stars) {
      const sx = arena.x + s.x * arena.w;
      const sy = arena.y + s.y * arena.h;
      const dx = sx - cx;
      const dy = sy - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < rs * scale * 1.15) continue;
      // Subtle visual gravitational lensing deflection of background stars
      const shift = Math.min(26, (rs * scale * rs * scale * 0.85) / Math.max(24, dist));
      const lx = sx + (dx / dist) * shift;
      const ly = sy + (dy / dist) * shift;
      c.fillStyle = s.hue === 'warm'
        ? `rgba(253, 224, 155, ${s.a})`
        : (s.hue === 'cool' ? `rgba(186, 230, 253, ${s.a})` : `rgba(248, 250, 252, ${s.a})`);
      c.beginPath();
      c.arc(lx, ly, s.r, 0, Math.PI * 2);
      c.fill();
    }
  } else {
    c.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    c.lineWidth = 1;
    for (let gx = -8; gx <= 8; gx += 2) {
      const [px] = toPx(gx, 0);
      c.beginPath();
      c.moveTo(px, arena.y);
      c.lineTo(px, arena.y + arena.h);
      c.stroke();
    }
    for (let gy = -6; gy <= 6; gy += 2) {
      const [, py] = toPx(0, gy);
      c.beginPath();
      c.moveTo(arena.x, py);
      c.lineTo(arena.x + arena.w, py);
      c.stroke();
    }
  }

  // Critical impact parameter capture corridor (±b_c)
  const [, pyCritTop] = toPx(0, bCrit);
  const [, pyCritBot] = toPx(0, -bCrit);
  c.save();
  c.fillStyle = isDark ? 'rgba(244, 63, 94, 0.05)' : 'rgba(185, 28, 28, 0.05)';
  c.fillRect(arena.x, pyCritTop, arena.w, pyCritBot - pyCritTop);
  c.setLineDash([8, 7]);
  c.strokeStyle = isDark ? 'rgba(244, 63, 94, 0.55)' : 'rgba(185, 28, 28, 0.48)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(arena.x, pyCritTop);
  c.lineTo(arena.x + arena.w, pyCritTop);
  c.moveTo(arena.x, pyCritBot);
  c.lineTo(arena.x + arena.w, pyCritBot);
  c.stroke();
  c.restore();

  // Back accretion disk + lensed arches
  const rsPx = rs * scale;
  drawBhAccretionHalo(c, cx, cy, rsPx, bh.tiltDeg, bh.glow, isDark, 'back');

  // Photon sphere ring (r_ph = 1.5 r_s)
  const rPhPx = rPh * scale;
  c.save();
  if (isDark) {
    c.shadowColor = '#fbbf24';
    c.shadowBlur = 24 * bh.glow;
  }
  const phGrad = c.createRadialGradient(cx, cy, rsPx * 0.92, cx, cy, rPhPx * 1.38);
  phGrad.addColorStop(0, `rgba(251, 191, 36, ${0.85 * bh.glow})`);
  phGrad.addColorStop(0.45, `rgba(245, 158, 11, ${(isDark ? 0.42 : 0.28) * bh.glow})`);
  phGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  c.fillStyle = phGrad;
  c.beginPath();
  c.arc(cx, cy, rPhPx * 1.38, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // Render RK4 ray bundle
  for (let i = 0; i < cache.rays.length; i += 1) {
    const ray = cache.rays[i];
    if (ray.pts.length < 2) continue;
    const nearCrit = !ray.captured && Math.abs(Math.abs(ray.b) - bCrit) < 0.46;
    const color = ray.captured ? theme.rose : (nearCrit ? theme.amberSoft : theme.cyan);
    const alpha = ray.captured ? 0.68 : (nearCrit ? 0.88 : 0.62);
    const lw = nearCrit ? 2.5 : 1.7;

    c.save();
    c.globalAlpha = alpha;
    if (isDark && nearCrit) {
      c.shadowColor = theme.amber;
      c.shadowBlur = 14 * bh.glow;
    }
    c.strokeStyle = color;
    c.lineWidth = lw;
    c.beginPath();
    for (let j = 0; j < ray.pts.length; j += 1) {
      const [px, py] = toPx(ray.pts[j][0], ray.pts[j][1]);
      if (j === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.stroke();
    c.restore();

    // Animated photon packet sliding along each trajectory
    const tFrac = ((bh.phase * 0.24 + i * 0.17) % 1.0 + 1.0) % 1.0;
    const pIdx = Math.min(ray.pts.length - 1, Math.floor(tFrac * (ray.pts.length - 1)));
    const [dotX, dotY] = toPx(ray.pts[pIdx][0], ray.pts[pIdx][1]);
    drawGlowDot(c, dotX, dotY, nearCrit ? 4.2 : 3.0, color, isDark);
  }

  // Highlighted probe ray driven by source offset y_s
  if (cache.probeRay.pts.length >= 2) {
    const pPts = cache.probeRay.pts.map(([wx, wy]) => toPx(wx, wy));
    drawGlowPath(c, pPts, theme.emerald, 3.6, isDark, false);
    const pFrac = ((bh.phase * 0.32) % 1.0 + 1.0) % 1.0;
    const pIdx = Math.min(pPts.length - 1, Math.floor(pFrac * (pPts.length - 1)));
    drawGlowDot(c, pPts[pIdx][0], pPts[pIdx][1], 6.0, theme.emerald, isDark);
  }

  // Event horizon shadow disk (r <= r_s)
  c.save();
  c.fillStyle = isDark ? '#02040a' : '#0f172a';
  c.beginPath();
  c.arc(cx, cy, rsPx, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = `rgba(251, 191, 36, ${Math.min(1, 0.35 + bh.glow * 0.65)})`;
  c.lineWidth = 2.6;
  if (isDark) {
    c.shadowColor = '#fbbf24';
    c.shadowBlur = 18 * bh.glow;
  }
  c.stroke();
  c.restore();

  // Front accretion disk drawn across the shadow
  drawBhAccretionHalo(c, cx, cy, rsPx, bh.tiltDeg, bh.glow, isDark, 'front');

  // Photon sphere dashed circle (exact r_ph = 1.5 r_s)
  c.save();
  c.setLineDash([7, 6]);
  c.strokeStyle = isDark ? 'rgba(253, 224, 71, 0.85)' : 'rgba(180, 83, 9, 0.85)';
  c.lineWidth = 2.0;
  c.beginPath();
  c.arc(cx, cy, rPhPx, 0, Math.PI * 2);
  c.stroke();
  c.restore();

  // Callout labels inside ray-tracing arena
  c.font = '600 14px "JetBrains Mono", monospace';
  c.textAlign = 'left';
  c.textBaseline = 'bottom';
  c.fillStyle = theme.rose;
  c.fillText(`+b_c = +${bCrit.toFixed(2)} r_s (capture boundary)`, arena.x + 16, pyCritTop - 6);
  c.textBaseline = 'top';
  c.fillText(`−b_c = −${bCrit.toFixed(2)} r_s`, arena.x + 16, pyCritBot + 6);

  c.textAlign = 'center';
  c.textBaseline = 'bottom';
  c.fillStyle = theme.amberSoft;
  c.fillText(`Photon Sphere  r_ph = 1.5 r_s (${rPh.toFixed(2)})`, cx, cy - rPhPx - 10);

  c.textBaseline = 'middle';
  c.fillStyle = '#f8fafc';
  c.font = '700 13px "JetBrains Mono", monospace';
  c.fillText(`r_s = ${rs.toFixed(2)}`, cx, cy);

  c.restore();

  // Arena border
  drawRoundRectPath(c, arena.x, arena.y, arena.w, arena.h, 12);
  c.strokeStyle = theme.border;
  c.lineWidth = 1.5;
  c.stroke();

  // Legend row under arena
  const legY = 958;
  const legItems = [
    [theme.cyan, 'Escaping Ray'],
    [theme.amberSoft, 'Photon-Sphere Grazing'],
    [theme.rose, 'Captured (|b| < b_c)'],
    [theme.emerald, `Probe Ray (b = ${cache.bProbe.toFixed(2)})`]
  ];
  let legX = 90;
  c.font = '600 14px Inter, sans-serif';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  for (const [col, txt] of legItems) {
    c.fillStyle = col;
    c.fillRect(legX, legY - 3, 24, 6);
    c.fillStyle = theme.muted;
    c.fillText(txt, legX + 32, legY);
    legX += c.measureText(txt).width + 62;
  }

  // RIGHT TOP CARD: Observer Sky View / Einstein Ring
  drawCardPanel(
    c,
    theme,
    1092,
    102,
    780,
    514,
    'Observer Sky View  (Einstein Ring & Warped Grid)',
    `y_s = ${bh.ys >= 0 ? '+' : ''}${bh.ys.toFixed(2)}`,
    theme.cyan
  );

  const sky = { x: 1126, y: 184, w: 712, h: 400 };
  const scx = sky.x + sky.w * 0.5;
  const scy = sky.y + sky.h * 0.5;
  const skyScale = 58;
  const thetaE = Math.sqrt(2.0 * rs) * 1.15; // normalized Einstein ring radius
  const thetaEPx = thetaE * skyScale;
  const shadowPx = rs * 0.58 * skyScale;

  c.save();
  drawRoundRectPath(c, sky.x, sky.y, sky.w, sky.h, 12);
  c.fillStyle = isDark ? '#020510' : '#f4efe2';
  c.fill();
  c.clip();

  // Warped background Einstein grid (inverse lens mapping: θ -> β = θ - θ_E² / θ)
  c.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.22)' : 'rgba(15, 76, 129, 0.20)';
  c.lineWidth = 1.1;
  const gridRange = 6.2;
  const drawWarpedLine = (isHoriz, fixed) => {
    c.beginPath();
    let started = false;
    for (let s = -gridRange; s <= gridRange; s += 0.14) {
      const bx = isHoriz ? s : fixed;
      const by = isHoriz ? fixed : s;
      const br = Math.hypot(bx, by);
      // Forward primary image branch θ_+ = (β + √(β² + 4θ_E²)) / 2
      const tr = br < 1e-4 ? thetaE : 0.5 * (br + Math.sqrt(br * br + 4.0 * thetaE * thetaE));
      const ux = br < 1e-4 ? 1 : bx / br;
      const uy = br < 1e-4 ? 0 : by / br;
      const px = scx + ux * tr * skyScale;
      const py = scy - uy * tr * skyScale;
      if (!started) {
        c.moveTo(px, py);
        started = true;
      } else {
        c.lineTo(px, py);
      }
    }
    c.stroke();
  };
  for (let g = -5; g <= 5; g += 1) {
    drawWarpedLine(true, g * 0.85);
    drawWarpedLine(false, g * 0.85);
  }

  // Faint Einstein ring locus (β = 0)
  c.save();
  c.setLineDash([5, 5]);
  c.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.48)' : 'rgba(15, 76, 129, 0.42)';
  c.lineWidth = 1.4;
  c.beginPath();
  c.arc(scx, scy, thetaEPx, 0, Math.PI * 2);
  c.stroke();
  c.restore();

  // Tilted glowing relativistic photon ring (stronger on approaching left side via Doppler beaming)
  c.save();
  const ringGlow = c.createRadialGradient(scx - shadowPx * 0.12, scy, shadowPx * 0.85, scx, scy, shadowPx * 1.9);
  ringGlow.addColorStop(0, `rgba(254, 240, 138, ${0.88 * bh.glow})`);
  ringGlow.addColorStop(0.32, `rgba(245, 158, 11, ${(isDark ? 0.55 : 0.35) * bh.glow})`);
  ringGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  c.fillStyle = ringGlow;
  c.beginPath();
  c.arc(scx, scy, shadowPx * 1.9, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // Black hole shadow core
  c.fillStyle = isDark ? '#01030a' : '#0f172a';
  c.beginPath();
  c.arc(scx, scy, shadowPx, 0, Math.PI * 2);
  c.fill();

  // Background source & exact gravitational lens equation arcs: θ_± = (β ± √(β² + 4θ_E²)) / 2
  const beta = bh.ys;
  const betaAbs = Math.abs(beta);
  const srcPy = scy - beta * skyScale;
  const ringPurity = Math.max(0, 1.0 - betaAbs / 0.22);

  if (ringPurity > 0.15) {
    // Near-exact alignment: luminous Einstein ring
    c.save();
    c.globalAlpha = 0.25 + 0.75 * ringPurity;
    c.strokeStyle = isDark ? '#7dd3fc' : '#0f4c81';
    c.lineWidth = 4.5 + 3.0 * bh.glow;
    if (isDark) {
      c.shadowColor = '#38bdf8';
      c.shadowBlur = 22 * bh.glow;
    }
    c.beginPath();
    c.arc(scx, scy, thetaEPx, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  // Primary (+) and secondary (−) tangential lensed arcs
  const thetaPlus = 0.5 * (betaAbs + Math.sqrt(betaAbs * betaAbs + 4.0 * thetaE * thetaE));
  const thetaMinus = 0.5 * (betaAbs - Math.sqrt(betaAbs * betaAbs + 4.0 * thetaE * thetaE));
  const signS = beta >= 0 ? -1 : 1; // canvas y inverted
  const spanPlus = Math.max(0.24, Math.min(1.65, (0.48 * thetaE) / Math.max(0.22, betaAbs)));
  const spanMinus = Math.max(0.18, Math.min(1.45, (0.36 * thetaE) / Math.max(0.22, betaAbs)));
  const baseAng = signS < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;

  c.save();
  if (isDark) {
    c.shadowColor = '#38bdf8';
    c.shadowBlur = 18 * bh.glow;
  }
  c.strokeStyle = isDark ? '#7dd3fc' : '#0f4c81';
  c.lineCap = 'round';
  c.lineWidth = 6.0;
  c.beginPath();
  c.arc(scx, scy, thetaPlus * skyScale, baseAng - spanPlus, baseAng + spanPlus);
  c.stroke();

  c.strokeStyle = theme.emerald;
  c.lineWidth = 4.2;
  const oppAng = baseAng + Math.PI;
  c.beginPath();
  c.arc(scx, scy, Math.abs(thetaMinus) * skyScale, oppAng - spanMinus, oppAng + spanMinus);
  c.stroke();
  c.restore();

  // Unlensed source marker (dashed ring + dot)
  drawGlowDot(c, scx, srcPy, 4.5, theme.amberSoft, isDark);
  c.strokeStyle = theme.amberSoft;
  c.lineWidth = 1.4;
  c.beginPath();
  c.arc(scx, srcPy, 9, 0, Math.PI * 2);
  c.stroke();

  c.font = '600 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'left';
  c.textBaseline = 'top';
  c.fillText(betaAbs < 0.12 ? 'Aligned: Complete Einstein Ring!' : `Primary θ₊ = ${thetaPlus.toFixed(2)}  |  Secondary θ₋ = ${thetaMinus.toFixed(2)}`, sky.x + 14, sky.y + 12);
  c.fillStyle = theme.amberSoft;
  c.textAlign = 'right';
  c.fillText(`θ_E = ${thetaE.toFixed(2)}`, sky.x + sky.w - 14, sky.y + 12);

  c.restore();
  drawRoundRectPath(c, sky.x, sky.y, sky.w, sky.h, 12);
  c.strokeStyle = theme.border;
  c.lineWidth = 1.4;
  c.stroke();

  // RIGHT BOTTOM CARD: Deflection Angle Curve & Invariant Readouts
  drawCardPanel(
    c,
    theme,
    1092,
    638,
    780,
    368,
    'Deflection Angle Δφ(b)  vs.  Weak-Field 2r_s / b',
    'Strong vs. Einstein Limit',
    theme.emerald
  );

  const plotRect = { x: 1164, y: 722, w: 676, h: 162 };
  const xMin = 0;
  const xMax = Math.max(10.0, bCrit * 3.8);
  const yMaxDeg = 180;
  drawAxesBox(c, theme, plotRect, xMin, xMax, 0, yMaxDeg, [0, 2, 4, 6, 8, 10], [0, 60, 120, 180], 'b', 'Δφ°');

  const pX = (bv) => plotRect.x + ((bv - xMin) / (xMax - xMin)) * plotRect.w;
  const pY = (dv) => plotRect.y + plotRect.h - (Math.min(yMaxDeg, dv) / yMaxDeg) * plotRect.h;

  // Vertical b_c asymptote line
  const bcPx = pX(bCrit);
  c.save();
  c.setLineDash([6, 5]);
  c.strokeStyle = theme.rose;
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(bcPx, plotRect.y);
  c.lineTo(bcPx, plotRect.y + plotRect.h);
  c.stroke();
  c.restore();

  // Weak-field curve Δφ = 2r_s / b
  const weakPts = [];
  for (let i = 0; i <= 70; i += 1) {
    const bv = bCrit * 0.55 + ((xMax - bCrit * 0.55) * i) / 70;
    const deg = ((2.0 * rs) / bv) * (180 / Math.PI);
    if (deg <= yMaxDeg) weakPts.push([pX(bv), pY(deg)]);
  }
  drawGlowPath(c, weakPts, theme.cyan, 2.2, isDark, true);

  // Exact RK4 curve
  const exactPts = cache.deflCurve
    .map((pt) => [pX(pt.b), pY((pt.exact * 180) / Math.PI)])
    .filter(([px, py]) => px <= plotRect.x + plotRect.w && py >= plotRect.y);
  drawGlowPath(c, exactPts, theme.amberSoft, 2.8, isDark, false);

  // Active probe ray marker
  if (bProbeAbs <= xMax) {
    const prX = pX(bProbeAbs);
    const prY = pY(exactDeg);
    drawGlowDot(c, prX, prY, 5.5, theme.emerald, isDark);
  }

  // Inline legend for deflection plot
  c.font = '600 12px "JetBrains Mono", monospace';
  c.textAlign = 'right';
  c.textBaseline = 'top';
  c.fillStyle = theme.amberSoft;
  c.fillText('— RK4 Exact', plotRect.x + plotRect.w - 8, plotRect.y + 8);
  c.fillStyle = theme.cyan;
  c.fillText('-- Weak 2r_s/b', plotRect.x + plotRect.w - 114, plotRect.y + 8);
  c.fillStyle = theme.rose;
  c.textAlign = 'left';
  c.fillText(`b_c=${bCrit.toFixed(2)}`, bcPx + 6, plotRect.y + 8);

  // 4-tile readout strip
  const boxY = 930;
  const bhBoxes = [
    ['Photon Sphere r_ph', `${rPh.toFixed(2)}`, theme.amberSoft],
    ['Critical b_c', `${bCrit.toFixed(3)}`, theme.rose],
    ['RK4 Δφ(b)', `${exactDeg.toFixed(1)}°`, theme.emerald],
    ['Weak 2r_s/b', `${weakDeg.toFixed(1)}°`, theme.cyanSoft]
  ];
  bhBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 1114 + idx * 186;
    drawRoundRectPath(c, bx, boxY, 174, 52, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 11.5px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 11, boxY + 17);
    c.font = '700 15.5px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 11, boxY + 37);
  });
}

// ---------------------------------------------------------------------------
// Model 16: Coupled Harmonic Oscillators, Normal Modes & Beats
// ---------------------------------------------------------------------------
function computeCoupledMetrics() {
  const co = state.coupled_oscillators;
  const m = co.m;
  const wp = Math.sqrt(co.k / m);
  const wm = Math.sqrt((co.k + 2.0 * co.kc) / m);
  const wb = Math.abs(wm - wp);
  const Tb = wb > 1e-5 ? (2.0 * Math.PI) / wb : Infinity;

  const qp = (co.x1 + co.x2) * Math.SQRT1_2;
  const qm = (co.x1 - co.x2) * Math.SQRT1_2;
  const vp = (co.v1 + co.v2) * Math.SQRT1_2;
  const vm = (co.v1 - co.v2) * Math.SQRT1_2;

  const E1 = 0.5 * m * co.v1 * co.v1 + 0.5 * co.k * co.x1 * co.x1;
  const E2 = 0.5 * m * co.v2 * co.v2 + 0.5 * co.k * co.x2 * co.x2;
  const Ec = 0.5 * co.kc * (co.x1 - co.x2) * (co.x1 - co.x2);
  const Etot = E1 + E2 + Ec;
  const Ep = 0.5 * m * (vp * vp + wp * wp * qp * qp);
  const Em = 0.5 * m * (vm * vm + wm * wm * qm * qm);
  const transferPct = (E1 + E2) > 1e-9 ? (100.0 * E2) / (E1 + E2) : 0.0;

  let modeLabel = 'Mixed';
  if (co.alpha <= -0.92) modeLabel = 'Anti-Phase';
  else if (co.alpha >= 0.92) modeLabel = 'In-Phase';
  else if (Math.abs(co.alpha) <= 0.12) modeLabel = 'Beat Exchange';

  return {
    wp,
    wm,
    wb,
    Tb,
    qp,
    qm,
    E1,
    E2,
    Ec,
    Etot,
    Ep,
    Em,
    transferPct,
    modeLabel
  };
}

function resetCoupledOscillators() {
  const co = state.coupled_oscillators;
  const psi = ((co.alpha + 1.0) * 0.5) * (Math.PI * 0.5); // -1 -> 0 (anti), 0 -> pi/4 (beat), +1 -> pi/2 (in-phase)
  const qp0 = Math.sin(psi);
  const qm0 = Math.cos(psi);
  co.x1 = (qp0 + qm0) * Math.SQRT1_2;
  co.x2 = (qp0 - qm0) * Math.SQRT1_2;
  co.v1 = 0.0;
  co.v2 = 0.0;
  co.simTime = 0.0;
  co.history = [{ t: 0.0, x1: co.x1, x2: co.x2, qp: qp0, qm: qm0 }];
}

function stepCoupledOscillators(dt) {
  const co = state.coupled_oscillators;
  const { k, kc, gamma, m } = co;
  const sub = 4;
  const h = dt / sub;

  const accel = (x1, v1, x2, v2) => {
    const a1 = (-(k * x1) - kc * (x1 - x2)) / m - gamma * v1;
    const a2 = (-(k * x2) + kc * (x1 - x2)) / m - gamma * v2;
    return [a1, a2];
  };

  for (let s = 0; s < sub; s += 1) {
    const { x1, v1, x2, v2 } = co;
    const [k1v1, k1v2] = accel(x1, v1, x2, v2);
    const [k2v1, k2v2] = accel(x1 + 0.5 * h * v1, v1 + 0.5 * h * k1v1, x2 + 0.5 * h * v2, v2 + 0.5 * h * k1v2);
    const [k3v1, k3v2] = accel(x1 + 0.5 * h * (v1 + 0.5 * h * k1v1), v1 + 0.5 * h * k2v1, x2 + 0.5 * h * (v2 + 0.5 * h * k1v2), v2 + 0.5 * h * k2v2);
    const x1e = x1 + h * (v1 + 0.5 * h * k2v1);
    const v1e = v1 + h * k3v1;
    const x2e = x2 + h * (v2 + 0.5 * h * k2v2);
    const v2e = v2 + h * k3v2;
    const [k4v1, k4v2] = accel(x1e, v1e, x2e, v2e);

    co.x1 += (h / 6.0) * (v1 + 2.0 * (v1 + 0.5 * h * k1v1) + 2.0 * (v1 + 0.5 * h * k2v1) + v1e);
    co.v1 += (h / 6.0) * (k1v1 + 2.0 * k2v1 + 2.0 * k3v1 + k4v1);
    co.x2 += (h / 6.0) * (v2 + 2.0 * (v2 + 0.5 * h * k1v2) + 2.0 * (v2 + 0.5 * h * k2v2) + v2e);
    co.v2 += (h / 6.0) * (k1v2 + 2.0 * k2v2 + 2.0 * k3v2 + k4v2);
    co.simTime += h;
  }

  co.history.push({
    t: co.simTime,
    x1: co.x1,
    x2: co.x2,
    qp: (co.x1 + co.x2) * Math.SQRT1_2,
    qm: (co.x1 - co.x2) * Math.SQRT1_2
  });
  while (co.history.length > 1 && co.simTime - co.history[0].t > 18.0) {
    co.history.shift();
  }
}

function drawCoilSpring(c, x1, x2, y, coils, amp, color, width) {
  const len = x2 - x1;
  const lead = Math.min(28, Math.abs(len) * 0.12);
  const bodyStart = x1 + lead;
  const bodyEnd = x2 - lead;
  const bodyLen = Math.max(8, bodyEnd - bodyStart);

  c.save();
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y);
  c.lineTo(bodyStart, y);
  const segs = coils * 2;
  for (let i = 1; i < segs; i += 1) {
    const px = bodyStart + (bodyLen * i) / segs;
    const py = y + (i % 2 === 1 ? -amp : amp);
    c.lineTo(px, py);
  }
  c.lineTo(bodyEnd, y);
  c.lineTo(x2, y);
  c.stroke();
  c.restore();
}

function drawAnchoredWall(c, x, topY, botY, side, theme) {
  c.save();
  c.fillStyle = theme.isDark ? '#1e293b' : '#cbd5e1';
  const w = 18;
  const wx = side === 'left' ? x - w : x;
  c.fillRect(wx, topY, w, botY - topY);
  c.strokeStyle = theme.axis;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x, topY);
  c.lineTo(x, botY);
  c.stroke();

  c.strokeStyle = theme.isDark ? 'rgba(148,163,184,0.45)' : 'rgba(71,85,105,0.5)';
  c.lineWidth = 1.4;
  for (let hy = topY + 6; hy < botY; hy += 12) {
    c.beginPath();
    if (side === 'left') {
      c.moveTo(x, hy);
      c.lineTo(x - 16, hy + 10);
    } else {
      c.moveTo(x, hy);
      c.lineTo(x + 16, hy + 10);
    }
    c.stroke();
  }
  c.restore();
}

function renderCoupledOscillators(c, theme) {
  const co = state.coupled_oscillators;
  const m = computeCoupledMetrics();
  const isDark = theme.isDark;

  drawStudioChrome(
    c,
    theme,
    MODEL_META.coupled_oscillators.tag,
    `ω₊ = ${m.wp.toFixed(2)}  ·  ω₋ = ${m.wm.toFixed(2)}  ·  Transfer ${m.transferPct.toFixed(0)}%`,
    `Coupled Oscillators · m=1 · ω₊ = √(k/m) = ${m.wp.toFixed(3)} · ω₋ = √((k+2k_c)/m) = ${m.wm.toFixed(3)} · ω_b = |ω₋−ω₊| = ${m.wb.toFixed(3)} rad/s`
  );

  // TOP FULL-WIDTH PHYSICAL RIG CARD
  drawCardPanel(
    c,
    theme,
    48,
    102,
    1824,
    308,
    `Two-Mass Three-Spring Rig  (${m.modeLabel})`,
    `k = ${co.k.toFixed(1)} · k_c = ${co.kc.toFixed(1)} · γ = ${co.gamma.toFixed(2)} · t = ${co.simTime.toFixed(2)} s`,
    theme.cyan
  );

  const wallL = 160;
  const wallR = 1760;
  const railY = 272;
  const eq1 = 680;
  const eq2 = 1240;
  const pxScale = 128;
  const halfBlock = 48;
  const m1x = eq1 + co.x1 * pxScale;
  const m2x = eq2 + co.x2 * pxScale;

  // Floor track
  c.save();
  c.strokeStyle = theme.border;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(wallL, railY + 46);
  c.lineTo(wallR, railY + 46);
  c.stroke();
  c.restore();

  // Walls
  drawAnchoredWall(c, wallL, 198, railY + 46, 'left', theme);
  drawAnchoredWall(c, wallR, 198, railY + 46, 'right', theme);

  // Equilibrium dashed ticks
  c.save();
  c.setLineDash([5, 5]);
  c.strokeStyle = theme.muted;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(eq1, 192);
  c.lineTo(eq1, railY + 62);
  c.moveTo(eq2, 192);
  c.lineTo(eq2, railY + 62);
  c.stroke();
  c.restore();

  // 3 Helical Springs
  drawCoilSpring(c, wallL, m1x - halfBlock, railY, 12, 22, theme.cyanSoft, 3.2);
  drawCoilSpring(c, m1x + halfBlock, m2x - halfBlock, railY, 11, 20, theme.amberSoft, 3.6);
  drawCoilSpring(c, m2x + halfBlock, wallR, railY, 12, 22, theme.rose, 3.2);

  // Spring constant labels
  c.font = '600 14px "JetBrains Mono", monospace';
  c.textAlign = 'center';
  c.textBaseline = 'bottom';
  c.fillStyle = theme.cyanSoft;
  c.fillText(`k = ${co.k.toFixed(1)}`, (wallL + m1x - halfBlock) * 0.5, railY - 30);
  c.fillStyle = theme.amberSoft;
  c.fillText(`k_c = ${co.kc.toFixed(1)}`, (m1x + m2x) * 0.5, railY - 30);
  c.fillStyle = theme.rose;
  c.fillText(`k = ${co.k.toFixed(1)}`, (m2x + halfBlock + wallR) * 0.5, railY - 30);

  // Mass Blocks m₁ and m₂
  const drawMassBlock = (bx, label, xVal, color, eShare) => {
    c.save();
    if (isDark && eShare > 0.05) {
      c.shadowColor = color;
      c.shadowBlur = 10 + 26 * eShare;
    }
    drawRoundRectPath(c, bx - halfBlock, railY - 40, halfBlock * 2, 80, 12);
    c.fillStyle = isDark ? '#0b1429' : '#ffffff';
    c.fill();
    c.strokeStyle = color;
    c.lineWidth = 3.2;
    c.stroke();
    c.restore();

    // Soft energy fill inside block
    c.save();
    drawRoundRectPath(c, bx - halfBlock + 4, railY - 36, halfBlock * 2 - 8, 72, 9);
    c.fillStyle = color;
    c.globalAlpha = 0.08 + 0.24 * eShare;
    c.fill();
    c.restore();

    c.font = '700 22px Inter, sans-serif';
    c.fillStyle = theme.text;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(label, bx, railY - 8);
    c.font = '600 13px "JetBrains Mono", monospace';
    c.fillStyle = color;
    c.fillText(`${xVal >= 0 ? '+' : ''}${xVal.toFixed(2)}`, bx, railY + 18);
  };

  const eDenom = Math.max(1e-6, m.E1 + m.E2);
  drawMassBlock(m1x, 'm₁', co.x1, theme.cyan, m.E1 / eDenom);
  drawMassBlock(m2x, 'm₂', co.x2, theme.rose, m.E2 / eDenom);

  // Displacement arrows from equilibrium
  c.font = '600 13px "JetBrains Mono", monospace';
  c.textAlign = 'center';
  c.textBaseline = 'top';
  c.fillStyle = theme.muted;
  c.fillText(`x₁ = 0`, eq1, railY + 64);
  c.fillText(`x₂ = 0`, eq2, railY + 64);
  if (Math.abs(m1x - eq1) > 10) drawCanvasArrow(c, eq1, railY + 56, m1x, railY + 56, theme.cyan, 2.4, 8);
  if (Math.abs(m2x - eq2) > 10) drawCanvasArrow(c, eq2, railY + 56, m2x, railY + 56, theme.rose, 2.4, 8);

  // Live 3-segment energy bar (E₁ | E_c | E₂)
  const barX = 160;
  const barY = 368;
  const barW = 1600;
  const barH = 18;
  const et = Math.max(1e-6, m.Etot);
  const w1 = (m.E1 / et) * barW;
  const wc = (m.Ec / et) * barW;
  const w2 = Math.max(0, barW - w1 - wc);

  drawRoundRectPath(c, barX, barY, barW, barH, 6);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.save();
  drawRoundRectPath(c, barX, barY, barW, barH, 6);
  c.clip();
  c.fillStyle = theme.cyan;
  c.fillRect(barX, barY, w1, barH);
  c.fillStyle = theme.amberSoft;
  c.fillRect(barX + w1, barY, wc, barH);
  c.fillStyle = theme.rose;
  c.fillRect(barX + w1 + wc, barY, w2, barH);
  c.restore();
  drawRoundRectPath(c, barX, barY, barW, barH, 6);
  c.strokeStyle = theme.border;
  c.lineWidth = 1.2;
  c.stroke();

  c.font = '600 12.5px "JetBrains Mono", monospace';
  c.textBaseline = 'bottom';
  c.textAlign = 'left';
  c.fillStyle = theme.cyan;
  c.fillText(`E₁ ${(100 * m.E1 / et).toFixed(0)}%`, barX, barY - 4);
  c.textAlign = 'center';
  c.fillStyle = theme.amberSoft;
  c.fillText(`Coupling E_c ${(100 * m.Ec / et).toFixed(0)}%  ·  Total E = ${m.Etot.toFixed(2)} J`, barX + barW * 0.5, barY - 4);
  c.textAlign = 'right';
  c.fillStyle = theme.rose;
  c.fillText(`E₂ ${(100 * m.E2 / et).toFixed(0)}%`, barX + barW, barY - 4);

  // BOTTOM LEFT CARD: Physical Displacements x₁(t), x₂(t) & Beat Envelope
  drawCardPanel(
    c,
    theme,
    48,
    432,
    900,
    574,
    'Physical Displacements  x₁(t), x₂(t)  & Beat Envelope',
    `T_b = ${Number.isFinite(m.Tb) ? `${m.Tb.toFixed(2)} s` : '∞'}`,
    theme.rose
  );

  const pRect1 = { x: 112, y: 522, w: 804, h: 356 };
  const tWin = 18.0;
  const tMax = Math.max(tWin, co.simTime);
  const tMin = tMax - tWin;
  const xTicks = [
    Math.round(tMin),
    Math.round(tMin + 4.5),
    Math.round(tMin + 9),
    Math.round(tMin + 13.5),
    Math.round(tMax)
  ];
  drawAxesBox(c, theme, pRect1, tMin, tMax, -1.25, 1.25, xTicks, [-1, -0.5, 0, 0.5, 1], 't (s)', 'x');

  const toP1 = (tv, yv) => [
    pRect1.x + ((tv - tMin) / tWin) * pRect1.w,
    pRect1.y + pRect1.h - ((yv + 1.25) / 2.5) * pRect1.h
  ];

  // Analytical beat envelope dashed curve when near single-mass beat preset
  if (Math.abs(co.alpha) <= 0.25 && m.wb > 1e-4) {
    const envTop = [];
    const envBot = [];
    for (let i = 0; i <= 140; i += 1) {
      const tv = tMin + (tWin * i) / 140;
      if (tv < 0) continue;
      const decay = Math.exp(-0.5 * co.gamma * tv);
      const env = Math.abs(Math.cos(0.5 * m.wb * tv)) * decay;
      envTop.push(toP1(tv, env));
      envBot.push(toP1(tv, -env));
    }
    drawGlowPath(c, envTop, theme.amberSoft, 1.8, isDark, true);
    drawGlowPath(c, envBot, theme.amberSoft, 1.8, isDark, true);
  }

  const ptsX1 = co.history.filter((h) => h.t >= tMin).map((h) => toP1(h.t, h.x1));
  const ptsX2 = co.history.filter((h) => h.t >= tMin).map((h) => toP1(h.t, h.x2));
  drawGlowPath(c, ptsX1, theme.cyan, 2.8, isDark, false);
  drawGlowPath(c, ptsX2, theme.rose, 2.8, isDark, false);

  if (ptsX1.length > 0) drawGlowDot(c, ptsX1[ptsX1.length - 1][0], ptsX1[ptsX1.length - 1][1], 5.0, theme.cyan, isDark);
  if (ptsX2.length > 0) drawGlowDot(c, ptsX2[ptsX2.length - 1][0], ptsX2[ptsX2.length - 1][1], 5.0, theme.rose, isDark);

  // Compact bottom readout strip (left card)
  const coLeftBoxes = [
    ['ω₊ = √(k/m)', `${m.wp.toFixed(3)} rad/s`, theme.emerald],
    ['ω₋ = √((k+2k_c)/m)', `${m.wm.toFixed(3)} rad/s`, theme.amberSoft],
    ['Beat ω_b', `${m.wb.toFixed(3)} rad/s`, theme.cyanSoft],
    ['Transfer E₂ %', `${m.transferPct.toFixed(1)}%`, theme.rose]
  ];
  coLeftBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 74 + idx * 214;
    const by = 928;
    drawRoundRectPath(c, bx, by, 202, 54, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 11.5px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 11, by + 17);
    c.font = '700 15px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 11, by + 37);
  });

  // BOTTOM RIGHT CARD: Normal Modes q₊(t), q₋(t) & Energy Split
  drawCardPanel(
    c,
    theme,
    972,
    432,
    900,
    574,
    'Normal Modes  q₊ = (x₁+x₂)/√2,  q₋ = (x₁−x₂)/√2',
    `α = ${co.alpha >= 0 ? '+' : ''}${co.alpha.toFixed(2)}`,
    theme.emerald
  );

  const pRect2 = { x: 1036, y: 522, w: 804, h: 300 };
  drawAxesBox(c, theme, pRect2, tMin, tMax, -1.25, 1.25, xTicks, [-1, -0.5, 0, 0.5, 1], 't (s)', 'q');

  const toP2 = (tv, yv) => [
    pRect2.x + ((tv - tMin) / tWin) * pRect2.w,
    pRect2.y + pRect2.h - ((yv + 1.25) / 2.5) * pRect2.h
  ];

  const ptsQp = co.history.filter((h) => h.t >= tMin).map((h) => toP2(h.t, h.qp));
  const ptsQm = co.history.filter((h) => h.t >= tMin).map((h) => toP2(h.t, h.qm));
  drawGlowPath(c, ptsQp, theme.emerald, 2.8, isDark, false);
  drawGlowPath(c, ptsQm, theme.amberSoft, 2.8, isDark, false);

  if (ptsQp.length > 0) drawGlowDot(c, ptsQp[ptsQp.length - 1][0], ptsQp[ptsQp.length - 1][1], 5.0, theme.emerald, isDark);
  if (ptsQm.length > 0) drawGlowDot(c, ptsQm[ptsQm.length - 1][0], ptsQm[ptsQm.length - 1][1], 5.0, theme.amberSoft, isDark);

  // Legend top-right inside plot
  c.font = '600 13px "JetBrains Mono", monospace';
  c.textAlign = 'right';
  c.textBaseline = 'top';
  c.fillStyle = theme.emerald;
  c.fillText('— q₊ (Symmetric)', pRect2.x + pRect2.w - 180, pRect2.y + 8);
  c.fillStyle = theme.amberSoft;
  c.fillText('— q₋ (Anti-Phase)', pRect2.x + pRect2.w - 10, pRect2.y + 8);

  // Normal Mode Energy Split Bars (E₊ vs E₋)
  const modeSum = Math.max(1e-6, m.Ep + m.Em);
  const fPlus = m.Ep / modeSum;
  const fMinus = m.Em / modeSum;
  const mbX = 1036;
  const mbW = 804;

  const drawModeBar = (yTop, label, frac, energyVal, omegaVal, color) => {
    c.font = '600 13.5px Inter, sans-serif';
    c.fillStyle = theme.text;
    c.textAlign = 'left';
    c.textBaseline = 'bottom';
    c.fillText(label, mbX, yTop - 4);
    c.font = '600 13px "JetBrains Mono", monospace';
    c.textAlign = 'right';
    c.fillStyle = color;
    c.fillText(`ω = ${omegaVal.toFixed(3)} rad/s · E = ${energyVal.toFixed(2)} J (${(frac * 100).toFixed(0)}%)`, mbX + mbW, yTop - 4);

    drawRoundRectPath(c, mbX, yTop, mbW, 20, 6);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.save();
    drawRoundRectPath(c, mbX, yTop, mbW, 20, 6);
    c.clip();
    c.fillStyle = color;
    c.fillRect(mbX, yTop, mbW * frac, 20);
    c.restore();
    drawRoundRectPath(c, mbX, yTop, mbW, 20, 6);
    c.strokeStyle = theme.border;
    c.lineWidth = 1.2;
    c.stroke();
  };

  drawModeBar(896, 'In-Phase Mode  q₊(t)', fPlus, m.Ep, m.wp, theme.emerald);
  drawModeBar(954, 'Anti-Phase Mode  q₋(t)', fMinus, m.Em, m.wm, theme.amberSoft);
}

// ---------------------------------------------------------------------------
// Model 17: 1D Maxwell EM Wave Propagation (Yee-Grid FDTD + Fresnel & Snell)
// ---------------------------------------------------------------------------
function getMaxwellSlabBounds(em = state.maxwell_em_wave) {
  const half = Math.round(em.slabWidth * 0.5);
  const center = 192;
  const start = Math.max(96, center - half);
  const end = Math.min(em.gridN - 64, start + Math.round(em.slabWidth));
  return { start, end, width: end - start };
}

function maxwellSourceEval(tau, em) {
  const omega = (2.0 * Math.PI) / em.lambdaCells;
  if (em.sourceMode === 'pulse') {
    const tau0 = 56.0;
    const sigma = Math.max(14.0, em.lambdaCells * 0.68);
    const arg = (tau - tau0) / sigma;
    return Math.exp(-0.5 * arg * arg) * Math.sin(omega * (tau - tau0));
  }
  const ramp = 28.0;
  const env = tau <= 0.0 ? 0.0 : (tau < ramp ? 0.5 * (1.0 - Math.cos((Math.PI * tau) / ramp)) : 1.0);
  return env * Math.sin(omega * tau);
}

function stepMaxwellEm(numSteps) {
  const em = state.maxwell_em_wave;
  const N = em.gridN;
  const S = em.courant;
  const src = em.srcIdx;
  const ez = em.ez;
  const hy = em.hy;
  const { start, end } = getMaxwellSlabBounds(em);
  const epsSlab = em.n2 * em.n2;
  const cMur = (S - 1.0) / (S + 1.0);

  for (let s = 0; s < numSteps; s += 1) {
    // 1. Leapfrog H_y update (half-integer positions i + 1/2)
    for (let i = 0; i < N - 1; i += 1) {
      hy[i] += S * (ez[i + 1] - ez[i]);
    }
    // TFSF magnetic-field correction at left source boundary (src - 1/2)
    const eIncAtSrc = maxwellSourceEval(em.stepCount * S, em);
    hy[src - 1] -= S * eIncAtSrc;

    // 2. Store boundary values for 1st-order Mur ABC
    const prevL0 = ez[0];
    const prevL1 = ez[1];
    const prevRN2 = ez[N - 2];
    const prevRN1 = ez[N - 1];

    // 3. Leapfrog E_z update (integer positions i)
    for (let i = 1; i < N - 1; i += 1) {
      const eps = (i >= start && i < end) ? epsSlab : 1.0;
      ez[i] += (S / eps) * (hy[i] - hy[i - 1]);
    }
    // TFSF electric-field correction at source node (right-going wave: H_inc = -E_inc)
    const eIncForE = maxwellSourceEval((em.stepCount + 0.5) * S + 0.5, em);
    ez[src] += S * eIncForE;

    // 4. 1st-order Mur Absorbing Boundary Conditions (left & right vacuum ends)
    ez[0] = prevL1 + cMur * (ez[1] - prevL0);
    ez[N - 1] = prevRN2 + cMur * (ez[N - 2] - prevRN1);

    em.stepCount += 1;
  }

  // Compute instantaneous field energies in left (reflected + incident) and right (transmitted) vacuum regions
  let eLeft = 0.0;
  let eRight = 0.0;
  for (let i = 1; i < src - 2; i += 1) {
    eLeft += 0.5 * (ez[i] * ez[i] + hy[i] * hy[i]);
  }
  for (let i = end + 1; i < N - 1; i += 1) {
    eRight += 0.5 * (ez[i] * ez[i] + hy[i] * hy[i]);
  }
  em.reflEnergy = eLeft;
  em.transEnergy = eRight;
}

function resetMaxwellEm(prewarm = true) {
  const em = state.maxwell_em_wave;
  em.ez.fill(0.0);
  em.hy.fill(0.0);
  em.stepCount = 0;
  em.reflEnergy = 0.0;
  em.transEnergy = 0.0;
  if (prewarm) {
    stepMaxwellEm(em.sourceMode === 'pulse' ? 420 : 620);
  }
}

function computeFresnelSlab(n1, n2, d, lambda) {
  const r1 = (n1 - n2) / (n1 + n2);
  const R1 = r1 * r1;
  const T1 = (4.0 * n1 * n2) / ((n1 + n2) * (n1 + n2));
  const delta = (2.0 * Math.PI * n2 * d) / lambda;
  const sinD = Math.sin(delta);
  const sin2D = sinD * sinD;
  const oneMinusR = 1.0 - R1;
  const denom = oneMinusR * oneMinusR + 4.0 * R1 * sin2D;
  const Rslab = denom > 1e-12 ? (4.0 * R1 * sin2D) / denom : 0.0;
  const Tslab = denom > 1e-12 ? (oneMinusR * oneMinusR) / denom : 1.0;
  return { r1, R1, T1, Rslab, Tslab, delta };
}

function computeFresnelAngles(n1, n2, thetaRad) {
  const sinT = (n1 / n2) * Math.sin(thetaRad);
  if (Math.abs(sinT) >= 1.0) {
    return { rs: 1.0, rp: 1.0, Rs: 1.0, Rp: 1.0, tir: true };
  }
  const cosI = Math.cos(thetaRad);
  const cosT = Math.sqrt(Math.max(0.0, 1.0 - sinT * sinT));
  const rs = (n1 * cosI - n2 * cosT) / (n1 * cosI + n2 * cosT);
  const rp = (n2 * cosI - n1 * cosT) / (n2 * cosI + n1 * cosT);
  return { rs, rp, Rs: rs * rs, Rp: rp * rp, tir: false };
}

function computeMaxwellMetrics() {
  const em = state.maxwell_em_wave;
  const n1 = 1.0;
  const n2 = em.n2;
  const slab = getMaxwellSlabBounds(em);
  const fr = computeFresnelSlab(n1, n2, slab.width, em.lambdaCells);
  const thetaBrewsterDeg = (Math.atan(n2 / n1) * 180.0) / Math.PI;
  const thetaCritDeg = n2 > n1 + 1e-6 ? (Math.asin(n1 / n2) * 180.0) / Math.PI : null;
  const lambdaSlab = em.lambdaCells / n2;
  return {
    n1,
    n2,
    slab,
    R1: fr.R1,
    T1: fr.T1,
    Rslab: fr.Rslab,
    Tslab: fr.Tslab,
    rtSumSingle: fr.R1 + fr.T1,
    rtSumSlab: fr.Rslab + fr.Tslab,
    thetaBrewsterDeg,
    thetaCritDeg,
    lambdaSlab,
    simT: em.stepCount * em.courant
  };
}

function renderMaxwellEmWave(c, theme) {
  const em = state.maxwell_em_wave;
  const m = computeMaxwellMetrics();
  const isDark = theme.isDark;
  const N = em.gridN;

  drawStudioChrome(
    c,
    theme,
    MODEL_META.maxwell_em_wave.tag,
    `R = ${(m.Rslab * 100).toFixed(1)}%  ·  T = ${(m.Tslab * 100).toFixed(1)}%  ·  R+T = ${m.rtSumSlab.toFixed(4)}`,
    `1D Yee FDTD (S = ${em.courant.toFixed(2)}, 1st-Order Mur ABC) · n₂ = ${m.n2.toFixed(2)} · λ₀ = ${em.lambdaCells} · λ₂ = λ₀/n₂ = ${m.lambdaSlab.toFixed(1)} · θ_B = ${m.thetaBrewsterDeg.toFixed(1)}°`
  );

  // TOP FULL-WIDTH CARD: Live 1D Yee-Grid FDTD Wave Field
  drawCardPanel(
    c,
    theme,
    48,
    102,
    1824,
    436,
    `Live 1D Yee-Grid FDTD Electromagnetic Field  (${em.sourceMode === 'cw' ? 'Continuous Wave' : 'Gaussian Pulse'})`,
    `t = ${m.simT.toFixed(1)} Δx/c  ·  d = ${m.slab.width} cells  ·  n₂ = ${m.n2.toFixed(2)}  ·  Mur ABC Active`,
    theme.cyan
  );

  const wRect = { x: 108, y: 186, w: 1708, h: 286 };
  const xToPx = (idx) => wRect.x + (idx / (N - 1)) * wRect.w;
  const yMid = wRect.y + wRect.h * 0.52;
  const yScale = 100.0;

  // Plot well background
  c.save();
  c.fillStyle = theme.cardWell;
  c.fillRect(wRect.x, wRect.y, wRect.w, wRect.h);

  // Dielectric slab shaded region
  const sx1 = xToPx(m.slab.start);
  const sx2 = xToPx(m.slab.end);
  const slabAlpha = Math.min(0.42, 0.08 + (m.n2 - 1.0) * 0.12);
  c.fillStyle = isDark ? `rgba(56, 189, 248, ${slabAlpha.toFixed(3)})` : `rgba(15, 76, 129, ${(slabAlpha * 0.75).toFixed(3)})`;
  c.fillRect(sx1, wRect.y, sx2 - sx1, wRect.h);

  // Slab boundary interfaces
  c.strokeStyle = theme.cyanSoft;
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(sx1, wRect.y);
  c.lineTo(sx1, wRect.y + wRect.h);
  c.moveTo(sx2, wRect.y);
  c.lineTo(sx2, wRect.y + wRect.h);
  c.stroke();

  // Horizontal subtle grid lines & zero axis
  c.strokeStyle = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.18)';
  c.lineWidth = 1;
  for (const val of [-1.0, -0.5, 0.5, 1.0]) {
    const py = yMid - val * yScale;
    c.beginPath();
    c.moveTo(wRect.x, py);
    c.lineTo(wRect.x + wRect.w, py);
    c.stroke();
  }
  c.strokeStyle = theme.axis;
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(wRect.x, yMid);
  c.lineTo(wRect.x + wRect.w, yMid);
  c.stroke();

  // TFSF Source Plane marker
  const srcPx = xToPx(em.srcIdx);
  c.setLineDash([6, 5]);
  c.strokeStyle = theme.amberSoft;
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(srcPx, wRect.y);
  c.lineTo(srcPx, wRect.y + wRect.h);
  c.stroke();
  c.setLineDash([]);

  // Clip waveforms to plot box
  c.beginPath();
  c.rect(wRect.x, wRect.y, wRect.w, wRect.h);
  c.clip();

  // Electromagnetic energy density glow ribbon u(x) = 0.5*(eps*Ez^2 + Hy^2)
  c.beginPath();
  c.moveTo(wRect.x, wRect.y + wRect.h);
  for (let i = 0; i < N; i += 1) {
    const eps = (i >= m.slab.start && i < m.slab.end) ? m.n2 * m.n2 : 1.0;
    const hAvg = i > 0 ? 0.5 * (em.hy[i] + em.hy[i - 1]) : em.hy[0];
    const u = Math.min(2.2, 0.5 * (eps * em.ez[i] * em.ez[i] + hAvg * hAvg));
    c.lineTo(xToPx(i), wRect.y + wRect.h - u * 34.0);
  }
  c.lineTo(wRect.x + wRect.w, wRect.y + wRect.h);
  c.closePath();
  c.fillStyle = isDark ? 'rgba(52, 211, 153, 0.14)' : 'rgba(11, 99, 67, 0.11)';
  c.fill();

  // Collect E_z and scaled -H_y points
  const ezPts = [];
  const hyPts = [];
  for (let i = 0; i < N; i += 1) {
    const px = xToPx(i);
    ezPts.push([px, yMid - em.ez[i] * yScale]);
    const hScaled = i < N - 1 ? -em.hy[i] : -em.hy[N - 2];
    hyPts.push([px + (0.5 * wRect.w) / (N - 1), yMid - hScaled * (yScale * 0.65)]);
  }
  drawGlowPath(c, hyPts, theme.amberSoft, 2.0, isDark, true);
  drawGlowPath(c, ezPts, theme.cyan, 3.0, isDark, false);
  c.restore();

  // Plot frame border
  c.save();
  c.strokeStyle = theme.axis;
  c.lineWidth = 1.6;
  c.strokeRect(wRect.x, wRect.y, wRect.w, wRect.h);

  // Region & boundary annotations
  c.font = '600 13.5px "JetBrains Mono", monospace';
  c.textBaseline = 'top';
  c.textAlign = 'left';
  c.fillStyle = theme.rose;
  c.fillText('← Mur ABC (SF)', wRect.x + 12, wRect.y + 10);

  c.textAlign = 'center';
  c.fillStyle = theme.amberSoft;
  c.fillText('TFSF Src', srcPx, wRect.y + 10);

  c.fillStyle = theme.cyanSoft;
  c.fillText(`Dielectric Slab  n₂ = ${m.n2.toFixed(2)}`, (sx1 + sx2) * 0.5, wRect.y + 10);
  c.fillStyle = theme.muted;
  c.fillText(`λ₂ = ${m.lambdaSlab.toFixed(1)}`, (sx1 + sx2) * 0.5, wRect.y + 30);

  c.textAlign = 'right';
  c.fillStyle = theme.emerald;
  c.fillText('Transmitted (n₁ = 1) · Mur ABC →', wRect.x + wRect.w - 12, wRect.y + 10);

  // Legend below wave plot
  c.font = '600 13.5px "JetBrains Mono", monospace';
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  const legY = 502;
  c.fillStyle = theme.cyan;
  c.fillText('━━ E_z(x, t) Electric Field', wRect.x, legY);
  c.fillStyle = theme.amberSoft;
  c.fillText('╌╌ −η₀H_y(x, t) Magnetic Field', wRect.x + 280, legY);
  c.fillStyle = theme.emerald;
  c.fillText('▓ Energy Density u(x, t) = ½(ε_r E_z² + η₀²H_y²)', wRect.x + 595, legY);

  c.textAlign = 'right';
  c.fillStyle = theme.muted;
  c.fillText(`Step #${em.stepCount}  ·  Refl Energy ${em.reflEnergy.toFixed(2)}  ·  Trans Energy ${em.transEnergy.toFixed(2)}`, wRect.x + wRect.w, legY);
  c.restore();

  // BOTTOM LEFT CARD: Fabry-Perot Slab Fresnel Spectrum R(λ), T(λ)
  drawCardPanel(
    c,
    theme,
    48,
    558,
    900,
    448,
    'Fresnel & Fabry-Perot Slab Spectrum  R(λ), T(λ)',
    `R + T = ${m.rtSumSlab.toFixed(4)}`,
    theme.emerald
  );

  const fRect = { x: 112, y: 656, w: 804, h: 214 };
  drawAxesBox(c, theme, fRect, 18, 72, 0, 1.0, [18, 30, 42, 54, 66, 72], [0, 0.25, 0.5, 0.75, 1.0], 'Wavelength λ₀ (cells)', 'Power');

  const toF = (lam, val) => [
    fRect.x + ((lam - 18) / 54) * fRect.w,
    fRect.y + fRect.h - val * fRect.h
  ];

  const rPts = [];
  const tPts = [];
  for (let i = 0; i <= 180; i += 1) {
    const lam = 18 + (54 * i) / 180;
    const fr = computeFresnelSlab(1.0, m.n2, m.slab.width, lam);
    rPts.push(toF(lam, fr.Rslab));
    tPts.push(toF(lam, fr.Tslab));
  }
  drawGlowPath(c, tPts, theme.emerald, 2.8, isDark, false);
  drawGlowPath(c, rPts, theme.rose, 2.8, isDark, false);

  // Single-interface R₁ dashed reference line
  drawGlowPath(c, [toF(18, m.R1), toF(72, m.R1)], theme.amberSoft, 1.6, isDark, true);

  // Live λ cursor
  const [curX, curYR] = toF(em.lambdaCells, m.Rslab);
  const [, curYT] = toF(em.lambdaCells, m.Tslab);
  c.save();
  c.setLineDash([4, 4]);
  c.strokeStyle = theme.cyanSoft;
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(curX, fRect.y);
  c.lineTo(curX, fRect.y + fRect.h);
  c.stroke();
  c.restore();
  drawGlowDot(c, curX, curYR, 5.5, theme.rose, isDark);
  drawGlowDot(c, curX, curYT, 5.5, theme.emerald, isDark);

  c.font = '600 12.5px "JetBrains Mono", monospace';
  c.textAlign = 'right';
  c.textBaseline = 'bottom';
  c.fillStyle = theme.emerald;
  c.fillText('— T_slab', fRect.x + fRect.w - 224, fRect.y - 8);
  c.fillStyle = theme.rose;
  c.fillText('— R_slab', fRect.x + fRect.w - 124, fRect.y - 8);
  c.fillStyle = theme.amberSoft;
  c.fillText('╌ R₁ (1-face)', fRect.x + fRect.w, fRect.y - 8);

  const emLeftBoxes = [
    ['Single Face R₁', `${(m.R1 * 100).toFixed(2)}%`, theme.amberSoft],
    ['Slab Reflect R', `${(m.Rslab * 100).toFixed(2)}%`, theme.rose],
    ['Slab Transmit T', `${(m.Tslab * 100).toFixed(2)}%`, theme.emerald],
    ['Energy Check R+T', `${m.rtSumSlab.toFixed(4)}`, theme.cyanSoft]
  ];
  emLeftBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 74 + idx * 214;
    const by = 938;
    drawRoundRectPath(c, bx, by, 202, 52, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 11.5px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 11, by + 16);
    c.font = '700 15px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 11, by + 36);
  });

  // BOTTOM RIGHT CARD: Snell's Law Angular Reflectance (Brewster & Critical Angles)
  drawCardPanel(
    c,
    theme,
    972,
    558,
    900,
    448,
    "Snell's Law Fresnel  R_s(θ), R_p(θ)  & Critical Angles",
    `θ_B = ${m.thetaBrewsterDeg.toFixed(1)}°`,
    theme.amberSoft
  );

  const aRect = { x: 1036, y: 656, w: 540, h: 214 };
  drawAxesBox(c, theme, aRect, 0, 90, 0, 1.0, [0, 30, 45, 60, 90], [0, 0.25, 0.5, 0.75, 1.0], 'Incidence Angle θᵢ (deg)', 'R(θ)');

  const toA = (deg, val) => [
    aRect.x + (deg / 90) * aRect.w,
    aRect.y + aRect.h - val * aRect.h
  ];

  const rsExt = [];
  const rpExt = [];
  const rsInt = [];
  for (let deg = 0; deg <= 89.5; deg += 0.5) {
    const rad = (deg * Math.PI) / 180.0;
    const ext = computeFresnelAngles(1.0, m.n2, rad);
    const intl = computeFresnelAngles(m.n2, 1.0, rad);
    rsExt.push(toA(deg, ext.Rs));
    rpExt.push(toA(deg, ext.Rp));
    rsInt.push(toA(deg, intl.Rs));
  }
  drawGlowPath(c, rsExt, theme.cyan, 2.5, isDark, false);
  drawGlowPath(c, rpExt, theme.amberSoft, 2.8, isDark, false);
  drawGlowPath(c, rsInt, theme.rose, 2.0, isDark, true);

  // Legend above angular plot
  c.font = '600 12px "JetBrains Mono", monospace';
  c.textAlign = 'right';
  c.textBaseline = 'bottom';
  c.fillStyle = theme.cyan;
  c.fillText('— R_s (ext)', aRect.x + aRect.w - 208, aRect.y - 8);
  c.fillStyle = theme.amberSoft;
  c.fillText('— R_p (ext)', aRect.x + aRect.w - 108, aRect.y - 8);
  c.fillStyle = theme.rose;
  c.fillText('╌ R_s (TIR)', aRect.x + aRect.w, aRect.y - 8);

  // Brewster angle dot
  const [bPx, bPy] = toA(m.thetaBrewsterDeg, 0.0);
  drawGlowDot(c, bPx, bPy, 6.0, theme.amberSoft, isDark);
  c.font = '600 12px "JetBrains Mono", monospace';
  c.textAlign = 'center';
  c.textBaseline = 'bottom';
  c.fillStyle = theme.amberSoft;
  c.fillText(`θ_B=${m.thetaBrewsterDeg.toFixed(1)}°`, bPx, bPy - 10);

  // Critical angle vertical line (internal n₂ → n₁)
  if (m.thetaCritDeg !== null) {
    const [cPx] = toA(m.thetaCritDeg, 0.0);
    c.save();
    c.setLineDash([4, 4]);
    c.strokeStyle = theme.rose;
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(cPx, aRect.y);
    c.lineTo(cPx, aRect.y + aRect.h);
    c.stroke();
    c.restore();
    c.fillStyle = theme.rose;
    c.textAlign = m.thetaCritDeg > 65 ? 'right' : 'left';
    c.textBaseline = 'top';
    c.fillText(`θ_c=${m.thetaCritDeg.toFixed(1)}°`, cPx + (m.thetaCritDeg > 65 ? -5 : 5), aRect.y + 8);
  }

  // Mini Snell Ray-Optics Diagram on right side of bottom-right card
  const rBox = { x: 1598, y: 656, w: 248, h: 214 };
  drawRoundRectPath(c, rBox.x, rBox.y, rBox.w, rBox.h, 10);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.stroke();

  const rMidY = rBox.y + rBox.h * 0.5;
  const rCx = rBox.x + rBox.w * 0.5;
  // Lower medium n₂
  c.save();
  drawRoundRectPath(c, rBox.x + 2, rMidY, rBox.w - 4, rBox.h * 0.5 - 2, 8);
  c.fillStyle = isDark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(15, 76, 129, 0.12)';
  c.fill();
  c.restore();

  // Interface & normal
  c.strokeStyle = theme.cyanSoft;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(rBox.x + 12, rMidY);
  c.lineTo(rBox.x + rBox.w - 12, rMidY);
  c.stroke();

  c.save();
  c.setLineDash([4, 4]);
  c.strokeStyle = theme.muted;
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(rCx, rBox.y + 18);
  c.lineTo(rCx, rBox.y + rBox.h - 18);
  c.stroke();
  c.restore();

  // Incident ray at Brewster angle θ_B
  const thB = (m.thetaBrewsterDeg * Math.PI) / 180.0;
  const thT = Math.asin(Math.sin(thB) / m.n2);
  const rayLen = 80;
  const inX = rCx - rayLen * Math.sin(thB);
  const inY = rMidY - rayLen * Math.cos(thB);
  const refX = rCx + rayLen * Math.sin(thB);
  const refY = rMidY - rayLen * Math.cos(thB);
  const trX = rCx + rayLen * Math.sin(thT);
  const trY = rMidY + rayLen * Math.cos(thT);

  drawCanvasArrow(c, inX, inY, rCx, rMidY, theme.cyan, 2.5, 9);
  drawCanvasArrow(c, rCx, rMidY, refX, refY, theme.amberSoft, 2.2, 8);
  drawCanvasArrow(c, rCx, rMidY, trX, trY, theme.emerald, 2.5, 9);

  c.font = '600 11.5px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'left';
  c.textBaseline = 'top';
  c.fillText('n₁ = 1.00', rBox.x + 12, rBox.y + 10);
  c.fillStyle = theme.cyanSoft;
  c.fillText(`n₂ = ${m.n2.toFixed(2)}`, rBox.x + 12, rMidY + 10);
  c.fillStyle = theme.amberSoft;
  c.textAlign = 'right';
  c.fillText('R_p = 0 @ θ_B', rBox.x + rBox.w - 10, rBox.y + 10);
  c.fillStyle = theme.emerald;
  c.fillText('90° refl/refr', rBox.x + rBox.w - 10, rBox.y + rBox.h - 20);

  // Legend & summary boxes on bottom right
  const emRightBoxes = [
    ['Brewster θ_B', `${m.thetaBrewsterDeg.toFixed(2)}°`, theme.amberSoft],
    ['Critical θ_c (TIR)', m.thetaCritDeg !== null ? `${m.thetaCritDeg.toFixed(2)}°` : 'None (n₂=1)', theme.rose],
    ['Refractive n₂', `${m.n2.toFixed(2)} (ε=${(m.n2 * m.n2).toFixed(2)})`, theme.cyanSoft],
    ['Slab λ₂ = λ₀/n₂', `${m.lambdaSlab.toFixed(1)} cells`, theme.emerald]
  ];
  emRightBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 998 + idx * 214;
    const by = 938;
    drawRoundRectPath(c, bx, by, 202, 52, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 11.5px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 11, by + 16);
    c.font = '700 15px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 11, by + 36);
  });
}

// ---------------------------------------------------------------------------
// Model 18: Quantum Harmonic Oscillator Eigenstates & Coherent Wavepacket
// ---------------------------------------------------------------------------
function hermitePoly(n, xi) {
  if (n <= 0) return 1.0;
  if (n === 1) return 2.0 * xi;
  let h0 = 1.0;
  let h1 = 2.0 * xi;
  for (let k = 2; k <= n; k += 1) {
    const hk = 2.0 * xi * h1 - 2.0 * (k - 1) * h0;
    h0 = h1;
    h1 = hk;
  }
  return h1;
}

function qhoFactorial(n) {
  let out = 1.0;
  for (let i = 2; i <= n; i += 1) out *= i;
  return out;
}

function evalQhoPsi(x, t, qho) {
  const w = qho.omega;
  const norm0 = Math.pow(w / Math.PI, 0.25);
  if (qho.mode === 'eigenstate') {
    const n = qho.n;
    const xi = x * Math.sqrt(w);
    const amp = norm0 / Math.sqrt(Math.pow(2.0, n) * qhoFactorial(n));
    const spatial = amp * hermitePoly(n, xi) * Math.exp(-0.5 * xi * xi);
    const phase = -(n + 0.5) * w * t;
    return {
      re: spatial * Math.cos(phase),
      im: spatial * Math.sin(phase),
      prob: spatial * spatial
    };
  }
  // Exact Glauber coherent state |alpha(t)> with alpha(0) = |alpha|
  const a = qho.alphaAbs;
  const xAvg = Math.sqrt(2.0 / w) * a * Math.cos(w * t);
  const pAvg = -Math.sqrt(2.0 * w) * a * Math.sin(w * t);
  const dx = x - xAvg;
  const env = norm0 * Math.exp(-0.5 * w * dx * dx);
  const phase = pAvg * x - 0.5 * w * t - 0.5 * xAvg * pAvg;
  return {
    re: env * Math.cos(phase),
    im: env * Math.sin(phase),
    prob: env * env
  };
}

function computeQhoMetrics() {
  const qho = state.quantum_harmonic_oscillator;
  const w = qho.omega;
  const t = qho.simTime;
  const isCoh = qho.mode === 'coherent';
  const a = qho.alphaAbs;
  const n = qho.n;

  const xAvg = isCoh ? Math.sqrt(2.0 / w) * a * Math.cos(w * t) : 0.0;
  const pAvg = isCoh ? -Math.sqrt(2.0 * w) * a * Math.sin(w * t) : 0.0;
  const energyAvg = isCoh ? w * (a * a + 0.5) : w * (n + 0.5);
  const dx = isCoh ? 1.0 / Math.sqrt(2.0 * w) : Math.sqrt((n + 0.5) / w);
  const dp = isCoh ? Math.sqrt(w * 0.5) : Math.sqrt(w * (n + 0.5));
  const uncertainty = dx * dp; // in units of hbar (hbar = 1)
  const xTurn = Math.sqrt((2.0 * energyAvg) / (w * w));

  // Numerical norm & <x> check on spatial grid [-6, 6]
  const pts = 240;
  const xMin = -6.0;
  const xMax = 6.0;
  const step = (xMax - xMin) / pts;
  let normSum = 0.0;
  let xNumSum = 0.0;
  for (let i = 0; i <= pts; i += 1) {
    const xv = xMin + i * step;
    const wt = (i === 0 || i === pts) ? 0.5 : 1.0;
    const p = evalQhoPsi(xv, t, qho).prob;
    normSum += wt * p * step;
    xNumSum += wt * xv * p * step;
  }

  // Fock-state occupation probabilities P_k = |<k|psi>|^2 for k = 0..10
  const fockProbs = [];
  const a2 = a * a;
  const expNegA2 = Math.exp(-a2);
  for (let k = 0; k <= 10; k += 1) {
    if (isCoh) {
      fockProbs.push((expNegA2 * Math.pow(a2, k)) / qhoFactorial(k));
    } else {
      fockProbs.push(k === n ? 1.0 : 0.0);
    }
  }

  return {
    isCoh,
    w,
    t,
    xAvg,
    pAvg,
    energyAvg,
    dx,
    dp,
    uncertainty,
    xTurn,
    normCheck: normSum,
    xNum: xNumSum,
    fockProbs
  };
}

function renderQuantumHarmonicOscillator(c, theme) {
  const qho = state.quantum_harmonic_oscillator;
  const m = computeQhoMetrics();
  const isDark = theme.isDark;
  const modeLabel = m.isCoh ? `Coherent |α|=${qho.alphaAbs.toFixed(2)}` : `Eigenstate |n=${qho.n}⟩`;

  drawStudioChrome(
    c,
    theme,
    MODEL_META.quantum_harmonic_oscillator.tag,
    `⟨E⟩ = ${m.energyAvg.toFixed(2)}  ·  Δx·Δp/ħ = ${m.uncertainty.toFixed(3)}  ·  ${modeLabel}`,
    `QHO (ħ=m=1) · V(x) = ½ω²x² · ω = ${m.w.toFixed(2)} · ⟨x⟩ = ${m.xAvg >= 0 ? '+' : ''}${m.xAvg.toFixed(3)} · ∫|ψ|²dx = ${m.normCheck.toFixed(4)}`
  );

  // TOP FULL-WIDTH CARD: Potential Well V(x) with Energy Ladder & Overlaid ψ(x, t)
  drawCardPanel(
    c,
    theme,
    48,
    102,
    1824,
    452,
    `Harmonic Potential Well  V(x) = ½mω²x²  & Wavefunction Overlay  (${modeLabel})`,
    `t = ${m.t.toFixed(2)}  ·  ⟨x⟩(t) = ${m.xAvg >= 0 ? '+' : ''}${m.xAvg.toFixed(2)}  ·  x_turn = ±${m.xTurn.toFixed(2)}`,
    theme.cyan
  );

  const vRect = { x: 112, y: 186, w: 1696, h: 306 };
  const xMin = -5.0;
  const xMax = 5.0;
  const eMin = 0.0;
  const eMax = Math.max(9.0 * m.w, m.energyAvg + 3.2 * m.w);
  const toVX = (xv) => vRect.x + ((xv - xMin) / (xMax - xMin)) * vRect.w;
  const toVY = (ev) => vRect.y + vRect.h - ((ev - eMin) / (eMax - eMin)) * vRect.h;

  // Plot well background
  c.save();
  c.fillStyle = theme.cardWell;
  c.fillRect(vRect.x, vRect.y, vRect.w, vRect.h);
  c.beginPath();
  c.rect(vRect.x, vRect.y, vRect.w, vRect.h);
  c.clip();

  // Horizontal energy ladder E_0 .. E_6
  for (let lvl = 0; lvl <= 6; lvl += 1) {
    const en = m.w * (lvl + 0.5);
    if (en > eMax) continue;
    const py = toVY(en);
    const xt = Math.sqrt((2.0 * en) / (m.w * m.w));
    const isSel = !m.isCoh && lvl === qho.n;
    c.strokeStyle = isSel ? theme.cyan : (isDark ? 'rgba(148,163,184,0.24)' : 'rgba(71,85,105,0.26)');
    c.lineWidth = isSel ? 2.2 : 1.1;
    c.setLineDash(isSel ? [] : [5, 5]);
    c.beginPath();
    c.moveTo(toVX(Math.max(xMin, -xt)), py);
    c.lineTo(toVX(Math.min(xMax, xt)), py);
    c.stroke();
    c.setLineDash([]);
    c.font = `${isSel ? '700' : '500'} 12px "JetBrains Mono", monospace`;
    c.fillStyle = isSel ? theme.cyanSoft : theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    const labelX = Math.min(vRect.x + vRect.w - 78, toVX(xt) + 18);
    c.fillText(`E${lvl}=${en.toFixed(1)}`, labelX, py - 1);
  }

  // Highlighted <E> baseline
  const eAvgY = toVY(m.energyAvg);
  c.strokeStyle = theme.emerald;
  c.lineWidth = 1.8;
  c.setLineDash([7, 4]);
  c.beginPath();
  c.moveTo(vRect.x, eAvgY);
  c.lineTo(vRect.x + vRect.w, eAvgY);
  c.stroke();
  c.setLineDash([]);

  // Harmonic potential parabola V(x) = 0.5 * w^2 * x^2
  const vPts = [];
  for (let i = 0; i <= 220; i += 1) {
    const xv = xMin + ((xMax - xMin) * i) / 220;
    const vv = 0.5 * m.w * m.w * xv * xv;
    vPts.push([toVX(xv), toVY(vv)]);
  }
  drawGlowPath(c, vPts, isDark ? '#94a3b8' : '#475569', 2.8, isDark, false);

  // Sample psi(x, t) and anchor at <E>
  const probScale = 2.05 * m.w;
  const ampScale = 1.25 * m.w;
  const samples = [];
  for (let i = 0; i <= 280; i += 1) {
    const xv = xMin + ((xMax - xMin) * i) / 280;
    const ev = evalQhoPsi(xv, m.t, qho);
    samples.push({ x: xv, ...ev });
  }

  // Filled probability density |psi|^2
  c.beginPath();
  c.moveTo(toVX(samples[0].x), eAvgY);
  for (const s of samples) {
    c.lineTo(toVX(s.x), toVY(m.energyAvg + s.prob * probScale));
  }
  c.lineTo(toVX(samples[samples.length - 1].x), eAvgY);
  c.closePath();
  c.fillStyle = isDark ? 'rgba(52, 211, 153, 0.25)' : 'rgba(11, 99, 67, 0.20)';
  c.fill();

  const probPts = samples.map((s) => [toVX(s.x), toVY(m.energyAvg + s.prob * probScale)]);
  const rePts = samples.map((s) => [toVX(s.x), toVY(m.energyAvg + s.re * ampScale)]);
  const imPts = samples.map((s) => [toVX(s.x), toVY(m.energyAvg + s.im * ampScale)]);
  drawGlowPath(c, imPts, theme.amberSoft, 1.9, isDark, true);
  drawGlowPath(c, rePts, theme.cyan, 2.5, isDark, false);
  drawGlowPath(c, probPts, theme.emerald, 2.8, isDark, false);

  // Expectation value <x>(t) vertical marker & dot
  const xAvgPx = toVX(m.xAvg);
  c.strokeStyle = theme.rose;
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(xAvgPx, vRect.y);
  c.lineTo(xAvgPx, vRect.y + vRect.h);
  c.stroke();
  drawGlowDot(c, xAvgPx, eAvgY, 6.5, theme.rose, isDark);

  // Classical turning point dots
  drawGlowDot(c, toVX(-m.xTurn), eAvgY, 4.5, theme.amberSoft, isDark);
  drawGlowDot(c, toVX(m.xTurn), eAvgY, 4.5, theme.amberSoft, isDark);
  c.restore();

  // Frame & axis ticks for well
  c.save();
  c.strokeStyle = theme.axis;
  c.lineWidth = 1.6;
  c.strokeRect(vRect.x, vRect.y, vRect.w, vRect.h);
  c.font = '500 13.5px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.textBaseline = 'top';
  for (const xt of [-4, -3, -2, -1, 0, 1, 2, 3, 4]) {
    c.fillText(String(xt), toVX(xt), vRect.y + vRect.h + 7);
  }
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  c.fillText('E', vRect.x - 12, vRect.y + 18);
  c.fillText('0', vRect.x - 12, vRect.y + vRect.h - 4);
  c.textAlign = 'left';
  c.font = '600 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.emerald;
  c.fillText('▓ |ψ(x,t)|²', vRect.x + 14, vRect.y + 16);
  c.fillStyle = theme.cyan;
  c.fillText('━━ Re ψ', vRect.x + 132, vRect.y + 16);
  c.fillStyle = theme.amberSoft;
  c.fillText('╌╌ Im ψ', vRect.x + 224, vRect.y + 16);
  c.fillStyle = theme.rose;
  c.fillText(`│ ⟨x⟩(t) = ${m.xAvg >= 0 ? '+' : ''}${m.xAvg.toFixed(2)}`, vRect.x + 318, vRect.y + 16);
  c.fillStyle = theme.muted;
  c.textAlign = 'right';
  c.fillText('x (natural units √(ħ/mω))', vRect.x + vRect.w - 4, vRect.y + vRect.h + 36);
  c.restore();

  // BOTTOM LEFT CARD: Probability Density & Re/Im Wave Components
  drawCardPanel(
    c,
    theme,
    48,
    576,
    900,
    430,
    'Wavepacket Density  |ψ(x,t)|²  &  Re/Im Components',
    `Δx = ${m.dx.toFixed(3)}`,
    theme.emerald
  );

  const wBox = { x: 112, y: 660, w: 804, h: 210 };
  drawAxesBox(c, theme, wBox, -5, 5, -0.95, 0.95, [-4, -2, 0, 2, 4], [-0.8, -0.4, 0, 0.4, 0.8], 'Position x', 'ψ / |ψ|²');

  const toWX = (xv) => wBox.x + ((xv + 5) / 10) * wBox.w;
  const toWY = (yv) => wBox.y + wBox.h - ((yv + 0.95) / 1.9) * wBox.h;

  // ±Δx uncertainty band shaded around <x>(t)
  c.save();
  const bx1 = Math.max(wBox.x, toWX(m.xAvg - m.dx));
  const bx2 = Math.min(wBox.x + wBox.w, toWX(m.xAvg + m.dx));
  c.fillStyle = isDark ? 'rgba(244, 63, 94, 0.14)' : 'rgba(185, 28, 28, 0.10)';
  c.fillRect(bx1, wBox.y, Math.max(0, bx2 - bx1), wBox.h);
  c.restore();

  const bProbPts = samples.map((s) => [toWX(s.x), toWY(Math.min(0.92, s.prob))]);
  const bRePts = samples.map((s) => [toWX(s.x), toWY(Math.max(-0.92, Math.min(0.92, s.re)))]);
  const bImPts = samples.map((s) => [toWX(s.x), toWY(Math.max(-0.92, Math.min(0.92, s.im)))]);
  drawGlowPath(c, bImPts, theme.amberSoft, 1.8, isDark, true);
  drawGlowPath(c, bRePts, theme.cyan, 2.3, isDark, false);
  drawGlowPath(c, bProbPts, theme.emerald, 2.8, isDark, false);

  c.font = '600 12px "JetBrains Mono", monospace';
  c.textAlign = 'right';
  c.textBaseline = 'bottom';
  c.fillStyle = theme.rose;
  c.fillText('▒ ⟨x⟩ ± Δx band', wBox.x + wBox.w, wBox.y - 6);

  const qhoLeftBoxes = [
    ['⟨x⟩(t) Exact', `${m.xAvg >= 0 ? '+' : ''}${m.xAvg.toFixed(3)}`, theme.cyanSoft],
    ['⟨E⟩ / ħω', `${(m.energyAvg / m.w).toFixed(3)}`, theme.emerald],
    ['Δx·Δp / ħ', `${m.uncertainty.toFixed(3)}`, theme.amberSoft],
    ['∫|ψ|²dx Check', `${m.normCheck.toFixed(4)}`, theme.rose]
  ];
  qhoLeftBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 74 + idx * 214;
    const by = 938;
    drawRoundRectPath(c, bx, by, 202, 52, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 11.5px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 11, by + 16);
    c.font = '700 15px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 11, by + 36);
  });

  // BOTTOM RIGHT CARD: Fock Occupation Spectrum + Phase-Space (x, p/ω) Uncertainty
  drawCardPanel(
    c,
    theme,
    972,
    576,
    900,
    430,
    'Fock Spectrum P_k & Phase-Space 1-σ Orbit',
    m.uncertainty <= 0.505 ? 'Min Δ (0.5 ħ)' : `Δx·Δp = ${m.uncertainty.toFixed(2)} ħ`,
    theme.amberSoft
  );

  // Left half: Fock spectrum bar chart (extra headroom up to 1.15 for 100% label)
  const fBox = { x: 1030, y: 660, w: 416, h: 210 };
  drawAxesBox(c, theme, fBox, -0.5, 10.5, 0, 1.15, [0, 2, 4, 6, 8, 10], [0, 0.25, 0.5, 0.75, 1.0], 'Fock Number k', 'P_k');
  const barSlot = fBox.w / 11;
  for (let k = 0; k <= 10; k += 1) {
    const pk = m.fockProbs[k];
    const bh = Math.max(0, (pk / 1.15) * fBox.h);
    const bx = fBox.x + k * barSlot + 5;
    const by = fBox.y + fBox.h - bh;
    const col = m.isCoh ? theme.cyan : (k === qho.n ? theme.emerald : theme.muted);
    drawRoundRectPath(c, bx, by, barSlot - 10, bh, 4);
    c.fillStyle = col;
    c.globalAlpha = pk > 0.005 ? 0.88 : 0.2;
    c.fill();
    c.globalAlpha = 1.0;
    if (pk > 0.08) {
      c.font = '600 10.5px "JetBrains Mono", monospace';
      c.fillStyle = theme.text;
      c.textAlign = 'center';
      c.textBaseline = 'bottom';
      c.fillText(`${(pk * 100).toFixed(0)}%`, bx + (barSlot - 10) * 0.5, by - 4);
    }
  }

  // Right half: Phase-space (x, p/ω) diagram with isotropic 1:1 scaling
  const pBox = { x: 1492, y: 660, w: 350, h: 210 };
  drawAxesBox(c, theme, pBox, -4.8, 4.8, -2.9, 2.9, [-4, -2, 0, 2, 4], [-2, 0, 2], '⟨x⟩', '⟨p⟩/ω');
  const pCx = pBox.x + pBox.w * 0.5;
  const pCy = pBox.y + pBox.h * 0.5;
  const pScaleX = pBox.w / 9.6;
  const pScaleY = pBox.h / 5.8;

  if (m.isCoh) {
    // Classical orbit circle radius sqrt(2/w)*|alpha|
    const orbR = Math.sqrt(2.0 / m.w) * qho.alphaAbs;
    c.save();
    c.strokeStyle = theme.amberSoft;
    c.lineWidth = 1.8;
    c.setLineDash([5, 4]);
    c.beginPath();
    c.ellipse(pCx, pCy, orbR * pScaleX, orbR * pScaleY, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  // 1-sigma Heisenberg uncertainty ellipse centered at (<x>, <p>/w)
  const ux = pCx + m.xAvg * pScaleX;
  const uy = pCy - (m.pAvg / m.w) * pScaleY;
  c.save();
  c.fillStyle = isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(15, 76, 129, 0.18)';
  c.strokeStyle = theme.cyan;
  c.lineWidth = 2.2;
  c.beginPath();
  c.ellipse(ux, uy, m.dx * pScaleX, (m.dp / m.w) * pScaleY, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.restore();
  drawGlowDot(c, ux, uy, 5.5, theme.rose, isDark);

  const qhoRightBoxes = [
    ['Δx (Position)', `${m.dx.toFixed(3)}`, theme.cyanSoft],
    ['Δp (Momentum)', `${m.dp.toFixed(3)}`, theme.emerald],
    ['⟨p⟩(t) Exact', `${m.pAvg >= 0 ? '+' : ''}${m.pAvg.toFixed(3)}`, theme.amberSoft],
    ['Regime', m.isCoh ? 'Glauber Min-Δ' : `Fock n=${qho.n}`, theme.rose]
  ];
  qhoRightBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 998 + idx * 214;
    const by = 938;
    drawRoundRectPath(c, bx, by, 202, 52, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 11.5px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 11, by + 16);
    c.font = '700 15px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 11, by + 36);
  });
}

// ---------------------------------------------------------------------------
// MODEL 19: 2D Lamb-Oseen Vortex Dipole / Co-Rotating Pair Merger
// ---------------------------------------------------------------------------
function getLambOseenCoreRadius(ns = state.navier_stokes_vortex) {
  return Math.sqrt(ns.rc0 * ns.rc0 + 4.0 * ns.nu * Math.max(0.0, ns.simTime));
}

function lambOseenVelocityAt(px, py, vx, vy, gamma, rc) {
  const dx = px - vx;
  const dy = py - vy;
  const r2 = dx * dx + dy * dy;
  const rc2 = rc * rc;
  const inv2pi = 1.0 / (2.0 * Math.PI);
  let factor;
  if (r2 < 1e-8) {
    factor = gamma * inv2pi / rc2;
  } else {
    factor = (gamma * inv2pi / r2) * (1.0 - Math.exp(-r2 / rc2));
  }
  return [-factor * dy, factor * dx];
}

function lambOseenVorticityAt(px, py, ns = state.navier_stokes_vortex) {
  const rc = getLambOseenCoreRadius(ns);
  const rc2 = Math.max(1e-6, rc * rc);
  const invPiRc2 = 1.0 / (Math.PI * rc2);
  const d1 = (px - ns.x1) * (px - ns.x1) + (py - ns.y1) * (py - ns.y1);
  const d2 = (px - ns.x2) * (px - ns.x2) + (py - ns.y2) * (py - ns.y2);
  return invPiRc2 * (
    ns.gamma1 * Math.exp(-d1 / rc2) +
    ns.gamma2 * Math.exp(-d2 / rc2)
  );
}

function computeNavierStokesMetrics(ns = state.navier_stokes_vortex) {
  const rc = getLambOseenCoreRadius(ns);
  const rc2 = Math.max(1e-6, rc * rc);
  const dx = ns.x2 - ns.x1;
  const dy = ns.y2 - ns.y1;
  const sep = Math.hypot(dx, dy);
  const gTot = ns.gamma1 + ns.gamma2;
  // Exact analytical enstrophy Z = 0.5 * double_integral(omega^2 dx dy)
  const enstrophy = (
    ns.gamma1 * ns.gamma1 +
    ns.gamma2 * ns.gamma2 +
    2.0 * ns.gamma1 * ns.gamma2 * Math.exp(-(sep * sep) / (2.0 * rc2))
  ) / (4.0 * Math.PI * rc2);
  const omegaSinglePeak = Math.max(Math.abs(ns.gamma1), Math.abs(ns.gamma2)) / (Math.PI * rc2);
  const reGamma = Math.max(Math.abs(ns.gamma1), Math.abs(ns.gamma2)) / Math.max(ns.nu, 0.005);
  const isDipole = ns.gamma1 * ns.gamma2 < -1e-4 && Math.abs(gTot) < 0.35;
  const ratio = rc / Math.max(sep, 1e-4);
  let regime = 'Separated';
  if (isDipole) {
    regime = 'Translating Dipole';
  } else if (ns.gamma1 * ns.gamma2 > 0) {
    if (ratio >= 0.68) regime = 'Merged Core';
    else if (ratio >= 0.30) regime = 'Merging Pair';
    else regime = 'Co-Rotating';
  } else if (ns.gamma1 * ns.gamma2 < 0) {
    regime = 'Curving Asymmetric';
  }
  const cx = 0.5 * (ns.x1 + ns.x2);
  const cy = 0.5 * (ns.y1 + ns.y2);
  const uDipole = (Math.abs(ns.gamma1) / (2.0 * Math.PI * Math.max(sep, 0.05))) * (1.0 - Math.exp(-(sep * sep) / rc2));
  const omegaOrb = (gTot / (2.0 * Math.PI * Math.max(sep * sep, 0.05))) * (1.0 - Math.exp(-(sep * sep) / rc2));
  return {
    rc,
    sep,
    gTot,
    enstrophy,
    omegaSinglePeak,
    reGamma,
    isDipole,
    ratio,
    regime,
    cx,
    cy,
    uDipole,
    omegaOrb
  };
}

function resetNavierStokes(prewarm = true) {
  const ns = state.navier_stokes_vortex;
  ns.simTime = 0.0;
  ns.x1 = -0.5 * ns.d0;
  ns.y1 = 0.0;
  ns.x2 = 0.5 * ns.d0;
  ns.y2 = 0.0;
  ns.trail1 = [];
  ns.trail2 = [];
  ns.history = [];
  recordNavierStokesSample(ns);
  if (prewarm) {
    // Advance slightly so orbital/translation trails and Z(t) history are visible immediately
    for (let i = 0; i < 48; i += 1) {
      stepNavierStokes(0.025);
    }
  }
}

function recordNavierStokesSample(ns) {
  const m = computeNavierStokesMetrics(ns);
  ns.history.push({ t: ns.simTime, Z: m.enstrophy, rc: m.rc, sep: m.sep });
  if (ns.history.length > 420) ns.history.shift();
  ns.trail1.push([ns.x1, ns.y1]);
  ns.trail2.push([ns.x2, ns.y2]);
  if (ns.trail1.length > 140) ns.trail1.shift();
  if (ns.trail2.length > 140) ns.trail2.shift();
}

function stepNavierStokes(dt) {
  const ns = state.navier_stokes_vortex;
  const subSteps = 4;
  const h = Math.min(0.05, dt) / subSteps;

  const rhs = (x1, y1, x2, y2, tNow) => {
    const rc = Math.sqrt(ns.rc0 * ns.rc0 + 4.0 * ns.nu * Math.max(0.0, tNow));
    const [dx1, dy1] = lambOseenVelocityAt(x1, y1, x2, y2, ns.gamma2, rc);
    const [dx2, dy2] = lambOseenVelocityAt(x2, y2, x1, y1, ns.gamma1, rc);
    return [dx1, dy1, dx2, dy2];
  };

  for (let s = 0; s < subSteps; s += 1) {
    const t0 = ns.simTime;
    const k1 = rhs(ns.x1, ns.y1, ns.x2, ns.y2, t0);
    const k2 = rhs(ns.x1 + 0.5 * h * k1[0], ns.y1 + 0.5 * h * k1[1], ns.x2 + 0.5 * h * k1[2], ns.y2 + 0.5 * h * k1[3], t0 + 0.5 * h);
    const k3 = rhs(ns.x1 + 0.5 * h * k2[0], ns.y1 + 0.5 * h * k2[1], ns.x2 + 0.5 * h * k2[2], ns.y2 + 0.5 * h * k2[3], t0 + 0.5 * h);
    const k4 = rhs(ns.x1 + h * k3[0], ns.y1 + h * k3[1], ns.x2 + h * k3[2], ns.y2 + h * k3[3], t0 + h);
    ns.x1 += (h / 6.0) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    ns.y1 += (h / 6.0) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    ns.x2 += (h / 6.0) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
    ns.y2 += (h / 6.0) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
    ns.simTime += h;
  }

  const last = ns.history[ns.history.length - 1];
  if (!last || ns.simTime - last.t >= 0.08) {
    recordNavierStokesSample(ns);
  }
  if (ns.simTime >= ns.tMax) {
    resetNavierStokes(false);
  }
}

function nsSampleDivergingColor(valNorm, isDark) {
  // valNorm in [-1, 1]; negative = cyan/blue, positive = amber/rose
  const v = Math.max(-1, Math.min(1, valNorm));
  const a = Math.abs(v);
  const s = Math.pow(a, 0.72); // subtle boost for outer vorticity wings
  if (isDark) {
    if (v >= 0) {
      // #050914 -> #9f1239 -> #f97316 -> #fef08a
      if (s < 0.45) {
        const u = s / 0.45;
        return [5 + u * 165, 9 + u * 18, 20 + u * 45];
      }
      if (s < 0.80) {
        const u = (s - 0.45) / 0.35;
        return [170 + u * 79, 27 + u * 88, 65 - u * 43];
      }
      const u = (s - 0.80) / 0.20;
      return [249 + u * 5, 115 + u * 125, 22 + u * 116];
    }
    // #050914 -> #0c4a6e -> #22d3ee -> #cffafe
    if (s < 0.45) {
      const u = s / 0.45;
      return [5 + u * 7, 9 + u * 65, 20 + u * 90];
    }
    if (s < 0.80) {
      const u = (s - 0.45) / 0.35;
      return [12 + u * 22, 74 + u * 137, 110 + u * 128];
    }
    const u = (s - 0.80) / 0.20;
    return [34 + u * 173, 211 + u * 39, 238 + u * 16];
  }
  // Lecture Paper: #f8f4eb -> cobalt blue (-) / vermilion-crimson (+)
  if (v >= 0) {
    if (s < 0.50) {
      const u = s / 0.50;
      return [248 - u * 16, 244 - u * 124, 235 - u * 155];
    }
    const u = (s - 0.50) / 0.50;
    return [232 - u * 105, 120 - u * 91, 80 - u * 51];
  }
  if (s < 0.50) {
    const u = s / 0.50;
    return [248 - u * 189, 244 - u * 114, 235 - u * 15];
  }
  const u = (s - 0.50) / 0.50;
  return [59 - u * 44, 130 - u * 75, 220 - u * 85];
}

function renderNavierStokesVortex(c, theme) {
  const ns = state.navier_stokes_vortex;
  const m = computeNavierStokesMetrics(ns);
  const isDark = theme.isDark;

  drawStudioChrome(
    c,
    theme,
    MODEL_META.navier_stokes_vortex.tag,
    `Γ_tot = ${m.gTot >= 0 ? '+' : ''}${m.gTot.toFixed(1)}  ·  Z = ${m.enstrophy.toFixed(2)}  ·  r_c = ${m.rc.toFixed(2)}  ·  ${m.regime}`,
    `2D Lamb-Oseen · ∂_tω = ν∇²ω · ν = ${ns.nu.toFixed(3)} · Re_Γ = ${m.reGamma.toFixed(0)} · d(t) = ${m.sep.toFixed(2)} · r_c/d = ${m.ratio.toFixed(2)}`
  );

  // LEFT MAIN CARD: 2D Vorticity Heatmap + Streamlines + Velocity Arrows
  drawCardPanel(
    c,
    theme,
    48,
    102,
    1080,
    904,
    'Lamb-Oseen Vorticity ω(x,y,t) & Streamlines',
    `t = ${ns.simTime.toFixed(2)} s  ·  centroid (${m.cx.toFixed(2)}, ${m.cy.toFixed(2)})`,
    theme.cyan
  );

  const fBox = { x: 108, y: 186, w: 960, h: 696 };
  const halfW = 4.8;
  const halfH = halfW * (fBox.h / fBox.w); // 3.48 (isotropic 1:1 world units!)
  const wMinX = m.cx - halfW;
  const wMaxX = m.cx + halfW;
  const wMinY = m.cy - halfH;
  const wMaxY = m.cy + halfH;
  const toFX = (wx) => fBox.x + ((wx - wMinX) / (wMaxX - wMinX)) * fBox.w;
  const toFY = (wy) => fBox.y + fBox.h - ((wy - wMinY) / (wMaxY - wMinY)) * fBox.h;

  // Offscreen vorticity heatmap buffer
  const gw = 192;
  const gh = 140;
  if (!ns.fieldCanvas) {
    ns.fieldCanvas = document.createElement('canvas');
    ns.fieldCanvas.width = gw;
    ns.fieldCanvas.height = gh;
    ns.fieldCtx = ns.fieldCanvas.getContext('2d');
    ns.fieldImg = ns.fieldCtx.createImageData(gw, gh);
  }
  const data = ns.fieldImg.data;
  const rc2 = Math.max(1e-6, m.rc * m.rc);
  const invPiRc2 = 1.0 / (Math.PI * rc2);
  const omegaRef = Math.max(0.6, Math.max(
    Math.abs(lambOseenVorticityAt(ns.x1, ns.y1, ns)),
    Math.abs(lambOseenVorticityAt(ns.x2, ns.y2, ns))
  ) * 1.02);

  for (let iy = 0; iy < gh; iy += 1) {
    const wy = wMaxY - ((iy + 0.5) / gh) * (wMaxY - wMinY);
    for (let ix = 0; ix < gw; ix += 1) {
      const wx = wMinX + ((ix + 0.5) / gw) * (wMaxX - wMinX);
      const d1 = (wx - ns.x1) * (wx - ns.x1) + (wy - ns.y1) * (wy - ns.y1);
      const d2 = (wx - ns.x2) * (wx - ns.x2) + (wy - ns.y2) * (wy - ns.y2);
      const wVal = invPiRc2 * (ns.gamma1 * Math.exp(-d1 / rc2) + ns.gamma2 * Math.exp(-d2 / rc2));
      const [r, g, b] = nsSampleDivergingColor(wVal / omegaRef, isDark);
      const p = (iy * gw + ix) * 4;
      data[p] = r;
      data[p + 1] = g;
      data[p + 2] = b;
      data[p + 3] = 255;
    }
  }
  ns.fieldCtx.putImageData(ns.fieldImg, 0, 0);

  c.save();
  c.beginPath();
  c.rect(fBox.x, fBox.y, fBox.w, fBox.h);
  c.clip();
  c.imageSmoothingEnabled = true;
  c.drawImage(ns.fieldCanvas, fBox.x, fBox.y, fBox.w, fBox.h);

  // Subtle world-fixed grid (slides visually as dipole translates!)
  c.strokeStyle = isDark ? 'rgba(226,232,240,0.09)' : 'rgba(15,23,42,0.10)';
  c.lineWidth = 1;
  const gStartX = Math.floor(wMinX);
  const gEndX = Math.ceil(wMaxX);
  for (let gx = gStartX; gx <= gEndX; gx += 1) {
    const px = toFX(gx);
    c.beginPath();
    c.moveTo(px, fBox.y);
    c.lineTo(px, fBox.y + fBox.h);
    c.stroke();
  }
  const gStartY = Math.floor(wMinY);
  const gEndY = Math.ceil(wMaxY);
  for (let gy = gStartY; gy <= gEndY; gy += 1) {
    const py = toFY(gy);
    c.beginPath();
    c.moveTo(fBox.x, py);
    c.lineTo(fBox.x + fBox.w, py);
    c.stroke();
  }

  // Short RK2 streamlines seeded on a clean grid
  c.lineWidth = 1.35;
  c.strokeStyle = isDark ? 'rgba(248,250,252,0.24)' : 'rgba(15,23,42,0.22)';
  const sCols = 9;
  const sRows = 7;
  for (let sy = 0; sy < sRows; sy += 1) {
    for (let sx = 0; sx < sCols; sx += 1) {
      let x = wMinX + ((sx + 0.5) / sCols) * (wMaxX - wMinX);
      let y = wMinY + ((sy + 0.5) / sRows) * (wMaxY - wMinY);
      const pts = [[toFX(x), toFY(y)]];
      let valid = true;
      for (let st = 0; st < 8; st += 1) {
        const [u1a, v1a] = lambOseenVelocityAt(x, y, ns.x1, ns.y1, ns.gamma1, m.rc);
        const [u2a, v2a] = lambOseenVelocityAt(x, y, ns.x2, ns.y2, ns.gamma2, m.rc);
        const ux = u1a + u2a;
        const uy = v1a + v2a;
        const spd = Math.hypot(ux, uy);
        if (spd < 0.02 || spd > 8.0) { valid = false; break; }
        const ds = 0.11 / Math.max(0.28, spd);
        const mx = x + 0.5 * ux * ds;
        const my = y + 0.5 * uy * ds;
        const [u1b, v1b] = lambOseenVelocityAt(mx, my, ns.x1, ns.y1, ns.gamma1, m.rc);
        const [u2b, v2b] = lambOseenVelocityAt(mx, my, ns.x2, ns.y2, ns.gamma2, m.rc);
        x += (u1b + u2b) * ds;
        y += (v1b + v2b) * ds;
        pts.push([toFX(x), toFY(y)]);
      }
      if (valid && pts.length > 3) {
        c.beginPath();
        c.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k += 1) c.lineTo(pts[k][0], pts[k][1]);
        c.stroke();
      }
    }
  }

  // Velocity vector arrows on clean lattice
  const aCols = 11;
  const aRows = 8;
  for (let ay = 0; ay < aRows; ay += 1) {
    for (let ax = 0; ax < aCols; ax += 1) {
      const wx = wMinX + ((ax + 0.5) / aCols) * (wMaxX - wMinX);
      const wy = wMinY + ((ay + 0.5) / aRows) * (wMaxY - wMinY);
      const [u1, v1] = lambOseenVelocityAt(wx, wy, ns.x1, ns.y1, ns.gamma1, m.rc);
      const [u2, v2] = lambOseenVelocityAt(wx, wy, ns.x2, ns.y2, ns.gamma2, m.rc);
      const ux = u1 + u2;
      const uy = v1 + v2;
      const spd = Math.hypot(ux, uy);
      if (spd < 0.04) continue;
      const lenPx = Math.min(34, 8 + spd * 18);
      const ang = Math.atan2(-uy, ux);
      const px = toFX(wx);
      const py = toFY(wy);
      const ex = px + Math.cos(ang) * lenPx;
      const ey = py + Math.sin(ang) * lenPx;
      const alpha = Math.min(0.82, 0.22 + spd * 0.45);
      c.strokeStyle = isDark ? `rgba(248,250,252,${alpha.toFixed(2)})` : `rgba(15,23,42,${alpha.toFixed(2)})`;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(ex, ey);
      c.stroke();
      // Arrowhead
      c.fillStyle = c.strokeStyle;
      c.beginPath();
      c.moveTo(ex, ey);
      c.lineTo(ex - 6 * Math.cos(ang - 0.5), ey - 6 * Math.sin(ang - 0.5));
      c.lineTo(ex - 6 * Math.cos(ang + 0.5), ey - 6 * Math.sin(ang + 0.5));
      c.closePath();
      c.fill();
    }
  }

  // Trailing vortex center paths
  if (ns.trail1.length > 1) {
    const t1Pts = ns.trail1.map(([tx, ty]) => [toFX(tx), toFY(ty)]);
    const t2Pts = ns.trail2.map(([tx, ty]) => [toFX(tx), toFY(ty)]);
    drawGlowPath(c, t1Pts, ns.gamma1 >= 0 ? theme.amberSoft : theme.cyanSoft, 2.2, isDark, true);
    drawGlowPath(c, t2Pts, ns.gamma2 >= 0 ? theme.amberSoft : theme.cyanSoft, 2.2, isDark, true);
  }

  // Separation connector line
  const p1x = toFX(ns.x1);
  const p1y = toFY(ns.y1);
  const p2x = toFX(ns.x2);
  const p2y = toFY(ns.y2);
  c.strokeStyle = isDark ? 'rgba(255,255,255,0.65)' : 'rgba(15,23,42,0.58)';
  c.lineWidth = 1.6;
  c.setLineDash([5, 5]);
  c.beginPath();
  c.moveTo(p1x, p1y);
  c.lineTo(p2x, p2y);
  c.stroke();
  c.setLineDash([]);

  // Core radius r_c(t) dashed rings
  const rcPx = (m.rc / (wMaxX - wMinX)) * fBox.w;
  const drawCoreOverlay = (px, py, gamma, lbl) => {
    const col = gamma >= 0 ? (isDark ? '#fde047' : '#991b1b') : (isDark ? '#7dd3fc' : '#0f4c81');
    c.strokeStyle = col;
    c.lineWidth = 2.1;
    c.setLineDash([6, 4]);
    c.beginPath();
    c.arc(px, py, Math.max(4, rcPx), 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    drawGlowDot(c, px, py, 5.5, col, isDark);
    c.font = '700 13px "JetBrains Mono", monospace';
    const labelText = `${lbl}: ${gamma >= 0 ? '+' : ''}${gamma.toFixed(1)}`;
    const tw = c.measureText(labelText).width;
    const lx = px - tw * 0.5 - 7;
    const ly = py - 34;
    drawRoundRectPath(c, lx, ly, tw + 14, 21, 5);
    c.fillStyle = isDark ? 'rgba(5, 8, 20, 0.80)' : 'rgba(255, 255, 255, 0.88)';
    c.fill();
    c.strokeStyle = col;
    c.lineWidth = 1.2;
    c.stroke();
    c.fillStyle = isDark ? '#f8fafc' : '#0f172a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(labelText, px, ly + 10.5);
  };
  drawCoreOverlay(p1x, p1y, ns.gamma1, 'Γ₁');
  drawCoreOverlay(p2x, p2y, ns.gamma2, 'Γ₂');
  c.restore();

  // Frame & axis ticks around fBox
  c.save();
  c.strokeStyle = theme.axis;
  c.lineWidth = 1.8;
  c.strokeRect(fBox.x, fBox.y, fBox.w, fBox.h);
  c.font = '500 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.textBaseline = 'top';
  for (let dxTick = -4; dxTick <= 4; dxTick += 2) {
    c.fillText((m.cx + dxTick).toFixed(1), toFX(m.cx + dxTick), fBox.y + fBox.h + 7);
  }
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  for (let dyTick = -3; dyTick <= 3; dyTick += 1.5) {
    c.fillText((m.cy + dyTick).toFixed(1), fBox.x - 10, toFY(m.cy + dyTick));
  }
  c.textAlign = 'center';
  c.textBaseline = 'top';
  c.font = '600 14px Inter, sans-serif';
  c.fillStyle = theme.text;
  c.fillText('World Position x (comoving centroid frame)', fBox.x + fBox.w * 0.5, fBox.y + fBox.h + 29);

  // Horizontal colorbar below x label (generous clearance from right status label)
  const cbX = fBox.x + 68;
  const cbY = 950;
  const cbW = 340;
  const cbH = 18;
  for (let i = 0; i < 180; i += 1) {
    const vn = -1 + (2 * i) / 179;
    const [r, g, b] = nsSampleDivergingColor(vn, isDark);
    c.fillStyle = `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
    c.fillRect(cbX + (i / 180) * cbW, cbY, cbW / 180 + 1, cbH);
  }
  c.strokeStyle = theme.axis;
  c.lineWidth = 1.2;
  c.strokeRect(cbX, cbY, cbW, cbH);
  c.font = '600 12.5px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  c.fillText(`−${omegaRef.toFixed(1)}`, cbX - 10, cbY + cbH * 0.5);
  c.textAlign = 'left';
  c.fillText(`+${omegaRef.toFixed(1)} ω`, cbX + cbW + 10, cbY + cbH * 0.5);

  // Status badge on right of colorbar
  c.textAlign = 'right';
  c.fillStyle = theme.emerald;
  c.fillText(`d = ${m.sep.toFixed(2)}  ·  r_c = ${m.rc.toFixed(2)}  ·  ${m.regime}`, fBox.x + fBox.w, cbY + cbH * 0.5);
  c.restore();

  // TOP RIGHT CARD: Enstrophy Z(t) & Core Diffusion r_c(t)
  drawCardPanel(
    c,
    theme,
    1152,
    102,
    720,
    442,
    'Enstrophy Z(t) & Core Radius r_c(t)',
    `ν = ${ns.nu.toFixed(3)}`,
    theme.emerald
  );

  const zBox = { x: 1226, y: 204, w: 576, h: 274 };
  const tSpan = Math.max(8.0, ns.tMax);
  const zMax = Math.max(
    1.0,
    ...ns.history.map((p) => p.Z),
    (ns.gamma1 * ns.gamma1 + ns.gamma2 * ns.gamma2) / (2.5 * Math.PI * ns.rc0 * ns.rc0)
  );
  const rcMax = Math.max(1.8, m.sep * 0.85, m.rc * 1.25);
  drawAxesBox(c, theme, zBox, 0, tSpan, 0, zMax, [0, 7, 14, 21, 28], [0, Number((zMax * 0.5).toFixed(1)), Number(zMax.toFixed(1))], 'Simulation Time t (s)', 'Enstrophy Z(t)');

  const toZX = (tv) => zBox.x + (tv / tSpan) * zBox.w;
  const toZY = (zv) => zBox.y + zBox.h - Math.min(1, zv / zMax) * zBox.h;
  const toRY = (rv) => zBox.y + zBox.h - Math.min(1, rv / rcMax) * zBox.h;

  // Legend above zBox (no overlap!)
  c.save();
  c.font = '600 12.5px "JetBrains Mono", monospace';
  c.textBaseline = 'bottom';
  c.textAlign = 'left';
  c.fillStyle = theme.emerald;
  c.fillText('━━ Z(t) Enstrophy', zBox.x, zBox.y - 8);
  c.fillStyle = theme.amberSoft;
  c.fillText('━━ r_c(t) Core Radius', zBox.x + 178, zBox.y - 8);
  c.fillStyle = theme.rose;
  c.fillText(`╌╌ d/2 = ${(m.sep * 0.5).toFixed(2)}`, zBox.x + 372, zBox.y - 8);

  // Merger threshold line d/2 on r_c axis
  const mergeY = toRY(0.5 * m.sep);
  c.strokeStyle = theme.rose;
  c.lineWidth = 1.5;
  c.setLineDash([6, 5]);
  c.beginPath();
  c.moveTo(zBox.x, mergeY);
  c.lineTo(zBox.x + zBox.w, mergeY);
  c.stroke();
  c.setLineDash([]);

  // Right-side ticks for r_c(t)
  c.font = '500 12.5px "JetBrains Mono", monospace';
  c.fillStyle = theme.amberSoft;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  for (const frac of [0, 0.5, 1.0]) {
    const rv = frac * rcMax;
    c.fillText(rv.toFixed(1), zBox.x + zBox.w + 8, toRY(rv));
  }
  c.restore();

  if (ns.history.length > 1) {
    drawGlowPath(c, ns.history.map((p) => [toZX(p.t), toZY(p.Z)]), theme.emerald, 2.6, isDark, false);
    drawGlowPath(c, ns.history.map((p) => [toZX(p.t), toRY(p.rc)]), theme.amberSoft, 2.4, isDark, false);
    const cur = ns.history[ns.history.length - 1];
    drawGlowDot(c, toZX(cur.t), toZY(cur.Z), 5, theme.emerald, isDark);
    drawGlowDot(c, toZX(cur.t), toRY(cur.rc), 5, theme.amberSoft, isDark);
  }

  // BOTTOM RIGHT CARD: Midline Cross-Section ω(s, t) & Telemetry Boxes
  drawCardPanel(
    c,
    theme,
    1152,
    566,
    720,
    440,
    'Midline Vorticity Slice ω(s, t)',
    `Peak |ω| = ${omegaRef.toFixed(2)}`,
    theme.amberSoft
  );

  const sBox = { x: 1226, y: 650, w: 618, h: 204 };
  const sMax = Math.max(1.0, omegaRef * 1.15);
  const sMin = (ns.gamma1 < 0 || ns.gamma2 < 0) ? -sMax : -sMax * 0.15;
  drawAxesBox(
    c,
    theme,
    sBox,
    -4.5,
    4.5,
    sMin,
    sMax,
    [-4, -2, 0, 2, 4],
    [Number(sMin.toFixed(1)), 0, Number(sMax.toFixed(1))],
    'Coordinate s Along Vortex Axis',
    'ω(s, t)'
  );

  const uxAxis = m.sep > 1e-4 ? (ns.x2 - ns.x1) / m.sep : 1.0;
  const uyAxis = m.sep > 1e-4 ? (ns.y2 - ns.y1) / m.sep : 0.0;
  const toSX = (sv) => sBox.x + ((sv + 4.5) / 9.0) * sBox.w;
  const toSY = (wv) => sBox.y + sBox.h - ((wv - sMin) / (sMax - sMin)) * sBox.h;
  const slicePts = [];
  for (let i = 0; i <= 180; i += 1) {
    const sv = -4.5 + (9.0 * i) / 180;
    const wx = m.cx + sv * uxAxis;
    const wy = m.cy + sv * uyAxis;
    slicePts.push([toSX(sv), toSY(lambOseenVorticityAt(wx, wy, ns))]);
  }
  c.save();
  c.beginPath();
  c.moveTo(toSX(-4.5), toSY(0));
  for (const [px, py] of slicePts) c.lineTo(px, py);
  c.lineTo(toSX(4.5), toSY(0));
  c.closePath();
  c.fillStyle = isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(15, 76, 129, 0.14)';
  c.fill();
  c.restore();
  drawGlowPath(c, slicePts, theme.cyan, 2.6, isDark, false);

  const nsBoxes = [
    ['Γ_tot = Γ₁+Γ₂', `${m.gTot >= 0 ? '+' : ''}${m.gTot.toFixed(2)}`, theme.cyanSoft],
    ['Enstrophy Z(t)', `${m.enstrophy.toFixed(3)}`, theme.emerald],
    ['Core Radius r_c', `${m.rc.toFixed(3)}`, theme.amberSoft],
    ['Separation d(t)', `${m.sep.toFixed(3)}`, theme.rose]
  ];
  nsBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 1174 + idx * 172;
    const by = 932;
    drawRoundRectPath(c, bx, by, 162, 54, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 11.5px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 10, by + 17);
    c.font = '700 14.5px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 10, by + 38);
  });
}

// ---------------------------------------------------------------------------
// MODEL 20: 1D Quantum Barrier Tunneling (Unitary Split-Step Fourier)
// ---------------------------------------------------------------------------
function ensureSchrodingerTables(st = state.schrodinger_tunneling) {
  const N = st.gridN;
  if (!st.bitRev || st.bitRev.length !== N) {
    st.bitRev = new Uint32Array(N);
    const bits = Math.round(Math.log2(N));
    for (let i = 0; i < N; i += 1) {
      let x = i;
      let r = 0;
      for (let b = 0; b < bits; b += 1) {
        r = (r << 1) | (x & 1);
        x >>= 1;
      }
      st.bitRev[i] = r;
    }
  }
  const L = st.xMax - st.xMin;
  const dx = L / N;
  const dk = (2.0 * Math.PI) / L;
  for (let i = 0; i < N; i += 1) {
    const x = st.xMin + i * dx;
    const halfA = 0.5 * st.width;
    const ov = Math.max(0.0, Math.min(x + 0.5 * dx, halfA) - Math.max(x - 0.5 * dx, -halfA));
    st.pot[i] = st.v0 * (ov / dx);
    const vPhase = -0.5 * st.pot[i] * st.dt;
    st.vCos[i] = Math.cos(vPhase);
    st.vSin[i] = Math.sin(vPhase);

    const kIdx = i < N / 2 ? i : i - N;
    const kVal = kIdx * dk;
    st.kArr[i] = kVal;
    const kPhase = -0.5 * kVal * kVal * st.dt;
    st.kinCos[i] = Math.cos(kPhase);
    st.kinSin[i] = Math.sin(kPhase);
  }
}

function ssfFftInPlace(re, im, bitRev, inverse) {
  const N = re.length;
  for (let i = 0; i < N; i += 1) {
    const j = bitRev[i];
    if (j > i) {
      const tr = re[i]; re[i] = re[j]; re[j] = tr;
      const ti = im[i]; im[i] = im[j]; im[j] = ti;
    }
  }
  const sign = inverse ? 1.0 : -1.0;
  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1;
    const angStep = (sign * 2.0 * Math.PI) / size;
    const wCos = Math.cos(angStep);
    const wSin = Math.sin(angStep);
    for (let start = 0; start < N; start += size) {
      let curCos = 1.0;
      let curSin = 0.0;
      for (let k = 0; k < half; k += 1) {
        const i1 = start + k;
        const i2 = i1 + half;
        const xr = curCos * re[i2] - curSin * im[i2];
        const xi = curCos * im[i2] + curSin * re[i2];
        re[i2] = re[i1] - xr;
        im[i2] = im[i1] - xi;
        re[i1] += xr;
        im[i1] += xi;
        const nextCos = curCos * wCos - curSin * wSin;
        curSin = curCos * wSin + curSin * wCos;
        curCos = nextCos;
      }
    }
  }
  if (inverse) {
    const invN = 1.0 / N;
    for (let i = 0; i < N; i += 1) {
      re[i] *= invN;
      im[i] *= invN;
    }
  }
}

function exactBarrierTransmission(E, V0, a) {
  if (E <= 1e-12) return 0.0;
  if (V0 <= 1e-12) return 1.0;
  if (Math.abs(E - V0) < 1e-8) {
    return 1.0 / (1.0 + 0.5 * a * a * V0);
  }
  if (E < V0) {
    const kappa = Math.sqrt(2.0 * (V0 - E));
    const ka = kappa * a;
    if (ka > 28) return 0.0;
    const sh = Math.sinh(ka);
    return 1.0 / (1.0 + ((V0 * V0) / (4.0 * E * (V0 - E))) * sh * sh);
  }
  const q = Math.sqrt(2.0 * (E - V0));
  const sn = Math.sin(q * a);
  return 1.0 / (1.0 + ((V0 * V0) / (4.0 * E * (E - V0))) * sn * sn);
}

function wkbBarrierTransmission(E, V0, a) {
  if (E <= 1e-12) return 0.0;
  if (E >= V0) return 1.0;
  const expArg = -2.0 * a * Math.sqrt(2.0 * (V0 - E));
  if (expArg < -60) return 0.0;
  return Math.exp(expArg);
}

function updateSchrodingerAnalytic(st = state.schrodinger_tunneling) {
  const e0 = 0.5 * st.k0 * st.k0;
  st.tExactE0 = exactBarrierTransmission(e0, st.v0, st.width);
  st.tWkbE0 = wkbBarrierTransmission(e0, st.v0, st.width);
  // Wavepacket-averaged exact transmission over Gaussian momentum distribution |phi(k)|^2
  const s2 = st.sigma0 * st.sigma0;
  let wSum = 0.0;
  let tSum = 0.0;
  for (let i = -60; i <= 60; i += 1) {
    const dk = (i / 60) * (4.0 / st.sigma0);
    const kv = st.k0 + dk;
    if (kv <= 0.02) continue;
    const wt = Math.exp(-2.0 * s2 * dk * dk);
    wSum += wt;
    tSum += wt * exactBarrierTransmission(0.5 * kv * kv, st.v0, st.width);
  }
  st.tExactWp = wSum > 0 ? tSum / wSum : st.tExactE0;
}

function resetSchrodinger(prewarm = true) {
  const st = state.schrodinger_tunneling;
  ensureSchrodingerTables(st);
  updateSchrodingerAnalytic(st);
  const N = st.gridN;
  const dx = (st.xMax - st.xMin) / N;
  st.simTime = 0.0;
  st.stepCount = 0;
  st.history = [];
  st.maxNormErr = 0.0;

  let normSum = 0.0;
  const normPref = 1.0 / Math.pow(2.0 * Math.PI * st.sigma0 * st.sigma0, 0.25);
  for (let i = 0; i < N; i += 1) {
    const x = st.xMin + i * dx;
    const env = normPref * Math.exp(-((x - st.x0) * (x - st.x0)) / (4.0 * st.sigma0 * st.sigma0));
    const phase = st.k0 * (x - st.x0);
    st.psiRe[i] = env * Math.cos(phase);
    st.psiIm[i] = env * Math.sin(phase);
    normSum += (st.psiRe[i] * st.psiRe[i] + st.psiIm[i] * st.psiIm[i]) * dx;
  }
  // Exact normalization to 1.000000000000
  const invSqrt = 1.0 / Math.sqrt(normSum);
  for (let i = 0; i < N; i += 1) {
    st.psiRe[i] *= invSqrt;
    st.psiIm[i] *= invSqrt;
  }
  st.normInit = 1.0;
  recordSchrodingerSample(st);

  if (prewarm) {
    // Advance right to the dramatic splitting moment when wavepacket hits & tunnels through V0
    const targetSteps = Math.max(80, Math.min(200, Math.round((Math.abs(st.x0) / Math.max(2.0, st.k0)) / st.dt)));
    for (let s = 0; s < targetSteps; s += 1) {
      stepSchrodinger(1);
    }
  }
}

function stepSchrodinger(numSteps = 2) {
  const st = state.schrodinger_tunneling;
  const N = st.gridN;
  const re = st.psiRe;
  const im = st.psiIm;
  const vc = st.vCos;
  const vs = st.vSin;
  const kc = st.kinCos;
  const ks = st.kinSin;
  const br = st.bitRev;

  for (let s = 0; s < numSteps; s += 1) {
    // Half potential kick
    for (let i = 0; i < N; i += 1) {
      const r = re[i];
      const m = im[i];
      re[i] = r * vc[i] - m * vs[i];
      im[i] = r * vs[i] + m * vc[i];
    }
    // Kinetic drift in k-space (unitary FFT pair)
    ssfFftInPlace(re, im, br, false);
    for (let i = 0; i < N; i += 1) {
      const r = re[i];
      const m = im[i];
      re[i] = r * kc[i] - m * ks[i];
      im[i] = r * ks[i] + m * kc[i];
    }
    ssfFftInPlace(re, im, br, true);
    // Half potential kick
    for (let i = 0; i < N; i += 1) {
      const r = re[i];
      const m = im[i];
      re[i] = r * vc[i] - m * vs[i];
      im[i] = r * vs[i] + m * vc[i];
    }
    st.simTime += st.dt;
    st.stepCount += 1;
    if (st.stepCount % 2 === 0) {
      recordSchrodingerSample(st);
    }
  }

  // Auto-loop before packet edges wrap around periodic domain [-20, 20]
  const tWrap = (17.2 - st.x0) / Math.max(1.8, st.k0);
  if (st.simTime >= Math.min(6.2, Math.max(3.6, tWrap))) {
    resetSchrodinger(false);
  }
}

function computeSchrodingerMetrics(st = state.schrodinger_tunneling) {
  const N = st.gridN;
  const dx = (st.xMax - st.xMin) / N;
  const halfA = 0.5 * st.width;
  let rProb = 0.0;
  let bProb = 0.0;
  let tProb = 0.0;
  let xMean = 0.0;
  let maxProb = 0.0;
  for (let i = 0; i < N; i += 1) {
    const x = st.xMin + i * dx;
    const p = st.psiRe[i] * st.psiRe[i] + st.psiIm[i] * st.psiIm[i];
    const w = p * dx;
    if (x < -halfA) rProb += w;
    else if (x > halfA) tProb += w;
    else bProb += w;
    xMean += x * w;
    if (p > maxProb) maxProb = p;
  }
  const norm = rProb + bProb + tProb;
  const normErr = Math.abs(norm - 1.0);
  if (normErr > st.maxNormErr) st.maxNormErr = normErr;
  const e0 = 0.5 * st.k0 * st.k0;
  const eRatio = st.v0 > 0 ? e0 / st.v0 : 1.0;
  const regime = e0 < st.v0 * 0.98 ? 'Tunneling (E < V₀)' : (e0 > st.v0 * 1.02 ? 'Over-Barrier (E > V₀)' : 'Critical (E ≈ V₀)');
  return {
    R: rProb,
    B: bProb,
    T: tProb,
    norm,
    normErr,
    xMean,
    maxProb,
    e0,
    eRatio,
    regime
  };
}

function recordSchrodingerSample(st) {
  const m = computeSchrodingerMetrics(st);
  st.history.push({ t: st.simTime, R: m.R, B: m.B, T: m.T, norm: m.norm });
  if (st.history.length > 360) st.history.shift();
}

function renderSchrodingerTunneling(c, theme) {
  const st = state.schrodinger_tunneling;
  const m = computeSchrodingerMetrics(st);
  const isDark = theme.isDark;

  drawStudioChrome(
    c,
    theme,
    MODEL_META.schrodinger_tunneling.tag,
    `R = ${(m.R * 100).toFixed(1)}%  ·  T = ${(m.T * 100).toFixed(1)}%  ·  R+B+T = ${m.norm.toFixed(6)}`,
    `1D Strang SSF (ħ=m=1) · V₀=${st.v0.toFixed(1)} · a=${st.width.toFixed(2)} · k₀=${st.k0.toFixed(2)} (E₀=${m.e0.toFixed(2)}) · |Norm−1|=${m.normErr.toExponential(1)}`
  );

  // TOP FULL-WIDTH CARD: Wavefunction & Rectangular Barrier
  drawCardPanel(
    c,
    theme,
    48,
    102,
    1824,
    452,
    `1D Quantum Barrier Tunneling  |ψ(x, t)|², Re ψ, Im ψ  &  Potential V₀`,
    `t = ${st.simTime.toFixed(2)}  ·  ${m.regime}  ·  E₀/V₀ = ${m.eRatio.toFixed(2)}`,
    theme.cyan
  );

  const wRect = { x: 112, y: 186, w: 1696, h: 300 };
  const xMin = -17.5;
  const xMax = 17.5;
  const toWX = (xv) => wRect.x + ((xv - xMin) / (xMax - xMin)) * wRect.w;
  const baseY = wRect.y + wRect.h * 0.72; // zero baseline allowing clean negative Re/Im swings
  const topSpace = baseY - (wRect.y + 38);
  const eScaleMax = Math.max(16.0, st.v0 * 1.18, m.e0 * 1.25);
  const toEY = (ev) => baseY - (ev / eScaleMax) * topSpace;
  const probScale = topSpace * 1.55; // maps |psi|^2 ~ 0.45 nicely inside top band
  const ampScale = (wRect.y + wRect.h - baseY - 12) * 1.15;

  c.save();
  c.fillStyle = theme.cardWell;
  c.fillRect(wRect.x, wRect.y, wRect.w, wRect.h);
  c.beginPath();
  c.rect(wRect.x, wRect.y, wRect.w, wRect.h);
  c.clip();

  // Horizontal baseline y = 0
  c.strokeStyle = isDark ? 'rgba(148,163,184,0.32)' : 'rgba(71,85,105,0.35)';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(wRect.x, baseY);
  c.lineTo(wRect.x + wRect.w, baseY);
  c.stroke();

  // Potential Barrier V(x) = V0 on [-a/2, +a/2]
  const bx1 = toWX(-0.5 * st.width);
  const bx2 = toWX(0.5 * st.width);
  const byTop = toEY(st.v0);
  c.fillStyle = isDark ? 'rgba(245, 158, 11, 0.24)' : 'rgba(180, 83, 9, 0.16)';
  c.fillRect(bx1, byTop, Math.max(2, bx2 - bx1), baseY - byTop);
  c.strokeStyle = theme.amberSoft;
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(bx1, baseY);
  c.lineTo(bx1, byTop);
  c.lineTo(bx2, byTop);
  c.lineTo(bx2, baseY);
  c.stroke();

  // Energy E0 dashed reference line
  const e0Y = toEY(m.e0);
  c.strokeStyle = theme.rose;
  c.lineWidth = 1.6;
  c.setLineDash([7, 5]);
  c.beginPath();
  c.moveTo(wRect.x, e0Y);
  c.lineTo(wRect.x + wRect.w, e0Y);
  c.stroke();
  c.setLineDash([]);

  // Wavefunction curves from live SSF arrays
  const N = st.gridN;
  const dx = (st.xMax - st.xMin) / N;
  const probPts = [];
  const rePts = [];
  const imPts = [];
  for (let i = 0; i < N; i += 1) {
    const xv = st.xMin + i * dx;
    if (xv < xMin || xv > xMax) continue;
    const re = st.psiRe[i];
    const im = st.psiIm[i];
    const prob = re * re + im * im;
    const px = toWX(xv);
    probPts.push([px, baseY - Math.min(topSpace + 18, prob * probScale)]);
    rePts.push([px, baseY - re * ampScale]);
    imPts.push([px, baseY - im * ampScale]);
  }

  // Shaded probability density |psi|^2
  if (probPts.length > 1) {
    c.beginPath();
    c.moveTo(probPts[0][0], baseY);
    for (const [px, py] of probPts) c.lineTo(px, py);
    c.lineTo(probPts[probPts.length - 1][0], baseY);
    c.closePath();
    c.fillStyle = isDark ? 'rgba(52, 211, 153, 0.25)' : 'rgba(11, 99, 67, 0.18)';
    c.fill();
  }
  drawGlowPath(c, imPts, theme.amberSoft, 1.4, isDark, true);
  drawGlowPath(c, rePts, theme.cyan, 1.9, isDark, false);
  drawGlowPath(c, probPts, theme.emerald, 2.7, isDark, false);

  // Region percentage callouts
  c.font = '700 13.5px "JetBrains Mono", monospace';
  c.textBaseline = 'top';
  c.textAlign = 'left';
  c.fillStyle = theme.rose;
  c.fillText(`R = ${(m.R * 100).toFixed(1)}% (Reflected)`, wRect.x + 18, wRect.y + 42);
  c.textAlign = 'center';
  c.fillStyle = theme.amberSoft;
  c.fillText(`V₀=${st.v0.toFixed(1)} · B=${(m.B * 100).toFixed(1)}%`, 0.5 * (bx1 + bx2), Math.max(wRect.y + 12, byTop - 22));
  c.textAlign = 'right';
  c.fillStyle = theme.emerald;
  c.fillText(`T = ${(m.T * 100).toFixed(1)}% (Transmitted)`, wRect.x + wRect.w - 18, wRect.y + 42);
  c.textAlign = 'left';
  c.fillStyle = theme.rose;
  c.font = '600 12px "JetBrains Mono", monospace';
  c.fillText(`E₀ = ½k₀² = ${m.e0.toFixed(2)}`, wRect.x + 18, Math.min(baseY - 18, Math.max(wRect.y + 66, e0Y - 17)));
  c.restore();

  // Frame, ticks & non-overlapping top legend bar
  c.save();
  c.strokeStyle = theme.axis;
  c.lineWidth = 1.6;
  c.strokeRect(wRect.x, wRect.y, wRect.w, wRect.h);
  c.font = '500 13.5px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.textBaseline = 'top';
  for (const xt of [-15, -10, -5, 0, 5, 10, 15]) {
    c.fillText(String(xt), toWX(xt), wRect.y + wRect.h + 7);
  }
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  c.fillText('V, |ψ|²', wRect.x - 10, wRect.y + 26);
  c.fillText('0', wRect.x - 10, baseY);

  c.textAlign = 'left';
  c.font = '600 13px "JetBrains Mono", monospace';
  c.fillStyle = theme.emerald;
  c.fillText('▓ |ψ(x,t)|²', wRect.x + 18, wRect.y + 18);
  c.fillStyle = theme.cyan;
  c.fillText('━━ Re ψ', wRect.x + 138, wRect.y + 18);
  c.fillStyle = theme.amberSoft;
  c.fillText('╌╌ Im ψ', wRect.x + 230, wRect.y + 18);
  c.fillStyle = theme.amber;
  c.fillText('█ Barrier V₀', wRect.x + 324, wRect.y + 18);
  c.fillStyle = theme.muted;
  c.textAlign = 'right';
  c.fillText('Position x (natural units ħ = m = 1)', wRect.x + wRect.w - 4, wRect.y + wRect.h + 33);
  c.restore();

  // BOTTOM LEFT CARD: Transmission T(E) vs Energy Ratio E / V₀ (Exact vs WKB)
  drawCardPanel(
    c,
    theme,
    48,
    576,
    900,
    430,
    'Transmission T(E) vs. Energy E / V₀  (Exact & WKB)',
    `a = ${st.width.toFixed(2)}  ·  V₀ = ${st.v0.toFixed(1)}`,
    theme.emerald
  );

  const eBox = { x: 116, y: 672, w: 800, h: 196 };
  drawAxesBox(c, theme, eBox, 0.0, 2.5, 0.0, 1.05, [0, 0.5, 1.0, 1.5, 2.0, 2.5], [0, 0.2, 0.4, 0.6, 0.8, 1.0], 'Energy Ratio E / V₀', 'T(E)');
  const toTX = (ratio) => eBox.x + (ratio / 2.5) * eBox.w;
  const toTY = (tv) => eBox.y + eBox.h - (tv / 1.05) * eBox.h;

  // Legend cleanly above plot box
  c.save();
  c.font = '600 12.5px "JetBrains Mono", monospace';
  c.textBaseline = 'bottom';
  c.textAlign = 'left';
  c.fillStyle = theme.emerald;
  c.fillText('━━ Exact T(E)', eBox.x, eBox.y - 8);
  c.fillStyle = theme.amberSoft;
  c.fillText('╌╌ WKB Approx.', eBox.x + 148, eBox.y - 8);
  c.fillStyle = theme.rose;
  c.fillText('● Live T_num', eBox.x + 312, eBox.y - 8);

  // Shade sub-barrier region E < V0
  c.fillStyle = isDark ? 'rgba(245, 158, 11, 0.09)' : 'rgba(180, 83, 9, 0.07)';
  c.fillRect(eBox.x, eBox.y, toTX(1.0) - eBox.x, eBox.h);
  c.strokeStyle = isDark ? 'rgba(245, 158, 11, 0.45)' : 'rgba(180, 83, 9, 0.45)';
  c.lineWidth = 1.4;
  c.setLineDash([4, 4]);
  c.beginPath();
  c.moveTo(toTX(1.0), eBox.y);
  c.lineTo(toTX(1.0), eBox.y + eBox.h);
  c.stroke();
  c.setLineDash([]);
  c.restore();

  const exactPts = [];
  const wkbPts = [];
  for (let i = 0; i <= 200; i += 1) {
    const ratio = (2.5 * i) / 200;
    const E = ratio * st.v0;
    exactPts.push([toTX(ratio), toTY(exactBarrierTransmission(E, st.v0, st.width))]);
    wkbPts.push([toTX(ratio), toTY(wkbBarrierTransmission(E, st.v0, st.width))]);
  }
  drawGlowPath(c, wkbPts, theme.amberSoft, 2.0, isDark, true);
  drawGlowPath(c, exactPts, theme.emerald, 2.6, isDark, false);

  // Current packet E0/V0 marker
  const curRatioClamped = Math.min(2.48, Math.max(0.02, m.eRatio));
  c.save();
  c.strokeStyle = theme.cyanSoft;
  c.lineWidth = 1.4;
  c.setLineDash([3, 3]);
  c.beginPath();
  c.moveTo(toTX(curRatioClamped), eBox.y);
  c.lineTo(toTX(curRatioClamped), eBox.y + eBox.h);
  c.stroke();
  c.restore();
  drawGlowDot(c, toTX(curRatioClamped), toTY(st.tExactE0), 5.5, theme.emerald, isDark);
  drawGlowDot(c, toTX(curRatioClamped), toTY(m.T), 5.5, theme.rose, isDark);

  const stLeftBoxes = [
    ['Reflection R(t)', `${(m.R * 100).toFixed(2)}%`, theme.rose],
    ['Transmission T(t)', `${(m.T * 100).toFixed(2)}%`, theme.emerald],
    ['R + T (excl. B)', `${(m.R + m.T).toFixed(4)}`, theme.cyanSoft],
    ['Barrier Prob B(t)', `${(m.B * 100).toFixed(2)}%`, theme.amberSoft]
  ];
  stLeftBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 74 + idx * 214;
    const by = 936;
    drawRoundRectPath(c, bx, by, 202, 54, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 11.5px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 11, by + 17);
    c.font = '700 15px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 11, by + 38);
  });

  // BOTTOM RIGHT CARD: Probability History & Unitarity Check
  drawCardPanel(
    c,
    theme,
    972,
    576,
    900,
    430,
    'Probability History R(t), B(t), T(t) & Unitarity',
    `Norm = ${m.norm.toFixed(6)}`,
    theme.amberSoft
  );

  const hBox = { x: 1040, y: 672, w: 800, h: 196 };
  const tMaxPlot = Math.max(4.5, st.simTime * 1.15);
  drawAxesBox(c, theme, hBox, 0, tMaxPlot, 0, 1.08, [0, 1, 2, 3, 4], [0, 0.2, 0.4, 0.6, 0.8, 1.0], 'Time t (ħ/E units)', 'Probability');
  const toHX = (tv) => hBox.x + Math.min(1, tv / tMaxPlot) * hBox.w;
  const toHY = (pv) => hBox.y + hBox.h - Math.min(1.06, pv) / 1.08 * hBox.h;

  c.save();
  c.font = '600 12.5px "JetBrains Mono", monospace';
  c.textBaseline = 'bottom';
  c.textAlign = 'left';
  c.fillStyle = theme.cyan;
  c.fillText('━━ Norm=1', hBox.x, hBox.y - 8);
  c.fillStyle = theme.rose;
  c.fillText('━━ R(t)', hBox.x + 124, hBox.y - 8);
  c.fillStyle = theme.emerald;
  c.fillText('━━ T(t)', hBox.x + 216, hBox.y - 8);
  c.fillStyle = theme.amberSoft;
  c.fillText('━━ B(t) barrier', hBox.x + 308, hBox.y - 8);
  c.restore();

  if (st.history.length > 1) {
    drawGlowPath(c, st.history.map((p) => [toHX(p.t), toHY(p.norm)]), theme.cyan, 2.0, isDark, false);
    drawGlowPath(c, st.history.map((p) => [toHX(p.t), toHY(p.R)]), theme.rose, 2.4, isDark, false);
    drawGlowPath(c, st.history.map((p) => [toHX(p.t), toHY(p.T)]), theme.emerald, 2.5, isDark, false);
    drawGlowPath(c, st.history.map((p) => [toHX(p.t), toHY(p.B)]), theme.amberSoft, 2.1, isDark, false);
  }

  const stRightBoxes = [
    ['|Norm − 1| Max', `${st.maxNormErr.toExponential(2)}`, theme.cyanSoft],
    ['T_exact (E₀)', `${(st.tExactE0 * 100).toFixed(2)}%`, theme.emerald],
    ['T_WKB (E₀)', `${(st.tWkbE0 * 100).toFixed(2)}%`, theme.amberSoft],
    ['T_wp (Gaussian)', `${(st.tExactWp * 100).toFixed(2)}%`, theme.rose]
  ];
  stRightBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 998 + idx * 214;
    const by = 936;
    drawRoundRectPath(c, bx, by, 202, 54, 8);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 11.5px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 11, by + 17);
    c.font = '700 15px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 11, by + 38);
  });
}

// ---------------------------------------------------------------------------
// Model 21: 2D Symplectic Three-Body Choreography (Velocity-Verlet)
// ---------------------------------------------------------------------------
function getThreeBodyPresetData(preset, deltaM = 0) {
  const G = 1.0;
  let raw = [];
  let eps = 0.0;
  let worldHalfW = 1.72;
  let label = 'Moore–C–M Figure-8';
  let refNote = 'Exact period T ≈ 6.3259 · L_z = 0';

  if (preset === 'trojan') {
    const m1 = 1.0;
    const m2 = 0.025 * Math.max(0.25, 1.0 + 2.0 * deltaM);
    const m3 = 0.0005 + Math.abs(deltaM) * 0.03;
    const R = 1.55;
    const M = m1 + m2 + m3;
    const om = Math.sqrt(G * M / (R * R * R));
    const phiOffset = (deltaM * 0.55); // gentle libration around L4 (+60 deg) when perturbed
    const ang3 = Math.PI / 3 + phiOffset;
    raw = [
      { name: 'Sun',   m: m1, x: 0, y: 0, vx: 0, vy: 0 },
      { name: 'Earth', m: m2, x: R, y: 0, vx: 0, vy: om * R },
      { name: 'Trojan', m: m3, x: R * Math.cos(ang3), y: R * Math.sin(ang3), vx: -om * R * Math.sin(ang3), vy: om * R * Math.cos(ang3) }
    ];
    eps = 0.0;
    worldHalfW = 2.45;
    label = 'Sun–Earth–Trojan (L4/L5)';
    refNote = 'Equilateral Lagrange triangle · ±60°';
  } else if (preset === 'slingshot') {
    const m1 = 1.5;
    const m2 = 0.9;
    const m3 = 0.08;
    const R = 1.2;
    const vrel = Math.sqrt(G * (m1 + m2) / R);
    const r1 = (-m2 / (m1 + m2)) * R;
    const r2 = (m1 / (m1 + m2)) * R;
    const v1 = (-m2 / (m1 + m2)) * vrel;
    const v2 = (m1 / (m1 + m2)) * vrel;
    raw = [
      { name: 'Star A', m: m1, x: r1, y: 0, vx: 0, vy: v1 },
      { name: 'Star B', m: m2, x: r2, y: 0, vx: 0, vy: v2 },
      { name: 'Probe',  m: m3, x: -2.0, y: -0.9 + deltaM * 1.1, vx: 0.6 + deltaM * 0.35, vy: 0.4 - deltaM * 0.2 }
    ];
    eps = 0.02;
    worldHalfW = 2.85;
    label = 'Perturbed Binary Slingshot';
    refNote = 'Softened ε = 0.02 · Gravity assist flyby';
  } else {
    // Moore (1993) / Chenciner-Montgomery (2000) exact Figure-8 choreography
    const m1 = Math.max(0.5, 1.0 + deltaM);
    const m2 = 1.0;
    const m3 = 1.0;
    raw = [
      { name: 'Body 1', m: m1, x: -0.97000436, y:  0.24308753, vx:  0.466203685, vy:  0.43236573 },
      { name: 'Body 2', m: m2, x:  0.97000436, y: -0.24308753, vx:  0.466203685, vy:  0.43236573 },
      { name: 'Body 3', m: m3, x:  0.0,        y:  0.0,        vx: -0.93240737,  vy: -0.86473146 }
    ];
    eps = Math.abs(deltaM) < 1e-6 ? 0.0 : 0.006;
    worldHalfW = 1.55;
    label = 'Moore–C–M Figure-8';
    refNote = Math.abs(deltaM) < 1e-6 ? 'Exact period T ≈ 6.3259 · L_z = 0' : `Broken symmetry δm = ${deltaM >= 0 ? '+' : ''}${deltaM.toFixed(3)}`;
  }

  // Transform to exact barycentric rest frame so choreography stays anchored
  const Mtot = raw.reduce((s, b) => s + b.m, 0);
  const rcx = raw.reduce((s, b) => s + b.m * b.x, 0) / Mtot;
  const rcy = raw.reduce((s, b) => s + b.m * b.y, 0) / Mtot;
  const vcx = raw.reduce((s, b) => s + b.m * b.vx, 0) / Mtot;
  const vcy = raw.reduce((s, b) => s + b.m * b.vy, 0) / Mtot;
  const bodies = raw.map((b) => ({
    name: b.name,
    m: b.m,
    x: b.x - rcx,
    y: b.y - rcy,
    vx: b.vx - vcx,
    vy: b.vy - vcy
  }));

  return { bodies, eps, worldHalfW, label, refNote };
}

function threeBodyComputeAccel(bodies, eps) {
  const ax = [0, 0, 0];
  const ay = [0, 0, 0];
  const eps2 = eps * eps;
  for (let i = 0; i < 3; i += 1) {
    for (let j = i + 1; j < 3; j += 1) {
      const dx = bodies[j].x - bodies[i].x;
      const dy = bodies[j].y - bodies[i].y;
      const r2 = dx * dx + dy * dy + eps2;
      const invR3 = 1.0 / (r2 * Math.sqrt(r2));
      ax[i] += bodies[j].m * dx * invR3;
      ay[i] += bodies[j].m * dy * invR3;
      ax[j] -= bodies[i].m * dx * invR3;
      ay[j] -= bodies[i].m * dy * invR3;
    }
  }
  return { ax, ay };
}

function computeThreeBodyEnergy(bodies, eps) {
  let K = 0.0;
  let U = 0.0;
  const eps2 = eps * eps;
  for (let i = 0; i < 3; i += 1) {
    K += 0.5 * bodies[i].m * (bodies[i].vx * bodies[i].vx + bodies[i].vy * bodies[i].vy);
  }
  for (let i = 0; i < 3; i += 1) {
    for (let j = i + 1; j < 3; j += 1) {
      const dx = bodies[j].x - bodies[i].x;
      const dy = bodies[j].y - bodies[i].y;
      U -= (bodies[i].m * bodies[j].m) / Math.sqrt(dx * dx + dy * dy + eps2);
    }
  }
  return { K, U, E: K + U };
}

function computeThreeBodyAngMom(bodies) {
  let lz = 0.0;
  for (let i = 0; i < 3; i += 1) {
    lz += bodies[i].m * (bodies[i].x * bodies[i].vy - bodies[i].y * bodies[i].vx);
  }
  return lz;
}

function computeThreeBodyMetrics(tb = state.kepler_three_body) {
  const { K, U, E } = computeThreeBodyEnergy(tb.bodies, tb.eps);
  const lz = computeThreeBodyAngMom(tb.bodies);
  const denomE = Math.max(1e-6, Math.abs(tb.e0));
  const relDE = Math.abs(E - tb.e0) / denomE;
  const dL = Math.abs(lz - tb.l0);
  const meta = getThreeBodyPresetData(tb.preset, tb.deltaM);
  const regime = tb.preset === 'figure8'
    ? (Math.abs(tb.deltaM) < 1e-6 ? 'Exact Choreography' : 'Perturbed Orbit')
    : (tb.preset === 'trojan' ? 'Lagrange L4/L5' : 'Gravity Assist');
  return { K, U, E, lz, relDE, dL, regime, label: meta.label, refNote: meta.refNote, worldHalfW: meta.worldHalfW };
}

function resetThreeBody(preWarm = true) {
  const tb = state.kepler_three_body;
  const init = getThreeBodyPresetData(tb.preset, tb.deltaM);
  tb.bodies = init.bodies;
  tb.eps = init.eps;
  tb.simTime = 0.0;
  const en0 = computeThreeBodyEnergy(tb.bodies, tb.eps);
  tb.e0 = en0.E;
  tb.l0 = computeThreeBodyAngMom(tb.bodies);
  tb.maxRelDE = 0.0;
  tb.maxDL = 0.0;
  tb.trails = [[], [], []];
  tb.history = [];
  tb.trailAccum = 0.0;
  tb.histAccum = 0.0;
  for (let i = 0; i < 3; i += 1) tb.trails[i].push([tb.bodies[i].x, tb.bodies[i].y]);
  tb.history.push({ t: 0.0, K: en0.K, U: en0.U, E: en0.E, relDE: 1e-16 });
  if (preWarm) {
    // Advance slightly so initial frame immediately displays glowing choreography trails
    const warmDt = tb.preset === 'slingshot' ? 2.6 : (tb.preset === 'trojan' ? 2.2 : 1.9);
    const steps = Math.round(warmDt / 0.025);
    for (let s = 0; s < steps; s += 1) stepThreeBody(0.025, true);
  }
}

function stepThreeBody(dtSec, ignoreScale = false) {
  const tb = state.kepler_three_body;
  const totalDt = Math.min(0.08, dtSec * (ignoreScale ? 1.0 : tb.speedScale));
  if (totalDt <= 0) return;

  // Fine symplectic Velocity-Verlet substeps keep |ΔE/E0| tightly bounded
  let minPairDist = 10.0;
  for (let i = 0; i < 3; i += 1) {
    for (let j = i + 1; j < 3; j += 1) {
      const d = Math.hypot(tb.bodies[j].x - tb.bodies[i].x, tb.bodies[j].y - tb.bodies[i].y);
      if (d < minPairDist) minPairDist = d;
    }
  }
  const baseSubDt = minPairDist < 0.25 ? 0.0005 : 0.002;
  const nSub = Math.max(1, Math.min(80, Math.ceil(totalDt / baseSubDt)));
  const h = totalDt / nSub;

  const b = tb.bodies;
  let acc = threeBodyComputeAccel(b, tb.eps);
  for (let s = 0; s < nSub; s += 1) {
    for (let i = 0; i < 3; i += 1) {
      b[i].vx += 0.5 * h * acc.ax[i];
      b[i].vy += 0.5 * h * acc.ay[i];
      b[i].x += h * b[i].vx;
      b[i].y += h * b[i].vy;
    }
    acc = threeBodyComputeAccel(b, tb.eps);
    for (let i = 0; i < 3; i += 1) {
      b[i].vx += 0.5 * h * acc.ax[i];
      b[i].vy += 0.5 * h * acc.ay[i];
    }
  }
  tb.simTime += totalDt;

  const { K, U, E } = computeThreeBodyEnergy(b, tb.eps);
  const lz = computeThreeBodyAngMom(b);
  const relDE = Math.abs(E - tb.e0) / Math.max(1e-6, Math.abs(tb.e0));
  const dL = Math.abs(lz - tb.l0);
  if (relDE > tb.maxRelDE) tb.maxRelDE = relDE;
  if (dL > tb.maxDL) tb.maxDL = dL;

  tb.trailAccum += totalDt;
  if (tb.trailAccum >= 0.02) {
    tb.trailAccum = 0.0;
    for (let i = 0; i < 3; i += 1) {
      tb.trails[i].push([b[i].x, b[i].y]);
      while (tb.trails[i].length > tb.trailLen) tb.trails[i].shift();
    }
  }

  tb.histAccum += totalDt;
  if (tb.histAccum >= 0.04) {
    tb.histAccum = 0.0;
    tb.history.push({ t: tb.simTime, K, U, E, relDE: Math.max(1e-16, relDE) });
    if (tb.history.length > 240) tb.history.shift();
  }

  // Soft loop for departing slingshot or strongly escaped perturbed orbit
  if (!ignoreScale && (tb.preset === 'slingshot' && tb.simTime > 12.5)) {
    resetThreeBody(false);
  } else if (!ignoreScale && tb.simTime > 8.0) {
    const maxR = Math.max(
      Math.hypot(b[0].x, b[0].y),
      Math.hypot(b[1].x, b[1].y),
      Math.hypot(b[2].x, b[2].y)
    );
    if (maxR > 8.5) resetThreeBody(false);
  }
}

function renderThreeBody(c, theme) {
  const tb = state.kepler_three_body;
  if (!tb.bodies || tb.bodies.length !== 3) resetThreeBody(true);
  const m = computeThreeBodyMetrics(tb);
  const isDark = theme.isDark;
  const bodyColors = [theme.cyan, theme.amberSoft, theme.emerald];

  drawStudioChrome(
    c,
    theme,
    MODEL_META.kepler_three_body.tag,
    `|ΔE/E₀| = ${m.relDE.toExponential(1)}  ·  L_z = ${m.lz >= 0 ? '+' : ''}${m.lz.toFixed(4)}  ·  ${m.regime}`,
    `Velocity-Verlet (G=1, ε=${tb.eps.toFixed(3)}) · Preset: ${m.label} · δm=${tb.deltaM >= 0 ? '+' : ''}${tb.deltaM.toFixed(3)} · E₀=${tb.e0.toFixed(4)}`
  );

  // LEFT MAIN CARD: 2D Orbit Choreography Stage
  drawCardPanel(
    c,
    theme,
    48,
    102,
    1080,
    904,
    `${m.label} — Orbit Stage`,
    `t = ${tb.simTime.toFixed(2)} · speed ${tb.speedScale.toFixed(2)}×`,
    theme.cyan
  );

  const stage = { x: 84, y: 186, w: 1008, h: 742 };
  // Gently zoom out if a perturbed/slingshot body ventures past nominal frame
  let curMaxR = 0;
  for (let i = 0; i < 3; i += 1) {
    curMaxR = Math.max(curMaxR, Math.hypot(tb.bodies[i].x, tb.bodies[i].y));
  }
  const halfW = Math.max(m.worldHalfW, Math.min(6.2, curMaxR * 1.18));
  const halfH = halfW * (stage.h / stage.w);
  const toSX = (wx) => stage.x + ((wx + halfW) / (2 * halfW)) * stage.w;
  const toSY = (wy) => stage.y + stage.h - ((wy + halfH) / (2 * halfH)) * stage.h;

  c.save();
  drawRoundRectPath(c, stage.x, stage.y, stage.w, stage.h, 12);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.clip();

  // Isotropic coordinate grid
  c.strokeStyle = isDark ? 'rgba(148,163,184,0.11)' : 'rgba(71,85,105,0.13)';
  c.lineWidth = 1;
  const stepG = halfW > 3.2 ? 1.0 : 0.5;
  for (let gx = Math.floor(-halfW / stepG) * stepG; gx <= halfW; gx += stepG) {
    const px = toSX(gx);
    c.beginPath();
    c.moveTo(px, stage.y);
    c.lineTo(px, stage.y + stage.h);
    c.stroke();
  }
  for (let gy = Math.floor(-halfH / stepG) * stepG; gy <= halfH; gy += stepG) {
    const py = toSY(gy);
    c.beginPath();
    c.moveTo(stage.x, py);
    c.lineTo(stage.x + stage.w, py);
    c.stroke();
  }

  // Barycentric crosshairs
  const bx0 = toSX(0);
  const by0 = toSY(0);
  c.strokeStyle = isDark ? 'rgba(148,163,184,0.34)' : 'rgba(71,85,105,0.38)';
  c.lineWidth = 1.4;
  c.setLineDash([6, 6]);
  c.beginPath();
  c.moveTo(bx0, stage.y); c.lineTo(bx0, stage.y + stage.h);
  c.moveTo(stage.x, by0); c.lineTo(stage.x + stage.w, by0);
  c.stroke();
  c.setLineDash([]);

  // Lagrange equilateral triangle visual hint for Trojan L4 preset
  if (tb.preset === 'trojan') {
    const b0 = tb.bodies[0];
    const b1 = tb.bodies[1];
    const b2 = tb.bodies[2];
    c.strokeStyle = isDark ? 'rgba(52,211,153,0.30)' : 'rgba(11,99,67,0.32)';
    c.lineWidth = 1.6;
    c.setLineDash([7, 6]);
    c.beginPath();
    c.moveTo(toSX(b0.x), toSY(b0.y));
    c.lineTo(toSX(b1.x), toSY(b1.y));
    c.lineTo(toSX(b2.x), toSY(b2.y));
    c.closePath();
    c.stroke();
    c.setLineDash([]);
    // Label L4 & L5 points
    const dx = b1.x - b0.x;
    const dy = b1.y - b0.y;
    const l5x = b0.x + 0.5 * dx + (Math.sqrt(3) / 2) * dy;
    const l5y = b0.y + 0.5 * dy - (Math.sqrt(3) / 2) * dx;
    c.strokeStyle = isDark ? 'rgba(245,158,11,0.45)' : 'rgba(180,83,9,0.5)';
    c.beginPath();
    c.arc(toSX(l5x), toSY(l5y), 6, 0, Math.PI * 2);
    c.stroke();
    c.font = '600 13px "JetBrains Mono", monospace';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText('L5', toSX(l5x) + 10, toSY(l5y));
  }

  // Barycenter marker
  c.strokeStyle = theme.muted;
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(bx0, by0, 5, 0, Math.PI * 2);
  c.stroke();

  // Fading orbit trails for each body
  for (let i = 0; i < 3; i += 1) {
    const tr = tb.trails[i];
    if (tr.length < 2) continue;
    const nSeg = 8;
    const chunk = Math.max(2, Math.floor(tr.length / nSeg));
    for (let s = 0; s < tr.length - 1; s += chunk) {
      const end = Math.min(tr.length, s + chunk + 1);
      const frac = end / tr.length;
      const pts = [];
      for (let k = s; k < end; k += 1) pts.push([toSX(tr[k][0]), toSY(tr[k][1])]);
      c.save();
      c.globalAlpha = 0.14 + 0.78 * frac * frac;
      c.strokeStyle = bodyColors[i];
      c.lineWidth = 1.4 + 2.1 * frac;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < pts.length; k += 1) c.lineTo(pts[k][0], pts[k][1]);
      c.stroke();
      c.restore();
    }
  }

  // Velocity vectors + glowing bodies
  for (let i = 0; i < 3; i += 1) {
    const b = tb.bodies[i];
    const px = toSX(b.x);
    const py = toSY(b.y);
    const vLen = Math.min(68, Math.hypot(b.vx, b.vy) * 44);
    const ang = Math.atan2(-b.vy, b.vx);
    const ex = px + Math.cos(ang) * vLen;
    const ey = py + Math.sin(ang) * vLen;
    if (vLen > 6) {
      c.strokeStyle = bodyColors[i];
      c.lineWidth = 2.0;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(ex, ey);
      c.stroke();
      c.fillStyle = bodyColors[i];
      c.beginPath();
      c.moveTo(ex, ey);
      c.lineTo(ex - 7 * Math.cos(ang - 0.45), ey - 7 * Math.sin(ang - 0.45));
      c.lineTo(ex - 7 * Math.cos(ang + 0.45), ey - 7 * Math.sin(ang + 0.45));
      c.closePath();
      c.fill();
    }
    const rPx = Math.max(7, Math.min(18, 8.5 + Math.pow(b.m, 0.35) * 4.5));
    drawGlowDot(c, px, py, rPx, bodyColors[i], isDark);
    c.font = '700 13.5px "JetBrains Mono", monospace';
    c.fillStyle = theme.text;
    c.textAlign = 'left';
    c.textBaseline = 'bottom';
    c.fillText(`m${i + 1}`, px + rPx + 6, py - 4);
  }

  // Corner reference pill inside stage
  c.font = '600 13px "JetBrains Mono", monospace';
  const noteW = c.measureText(m.refNote).width + 24;
  drawRoundRectPath(c, stage.x + 14, stage.y + 14, noteW, 30, 8);
  c.fillStyle = isDark ? 'rgba(5, 8, 20, 0.78)' : 'rgba(255, 255, 255, 0.88)';
  c.fill();
  c.strokeStyle = theme.border;
  c.stroke();
  c.fillStyle = theme.cyanSoft;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(m.refNote, stage.x + 26, stage.y + 29);

  c.restore();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.5;
  drawRoundRectPath(c, stage.x, stage.y, stage.w, stage.h, 12);
  c.stroke();

  // Bottom body legend strip inside left card
  const legY = 964;
  c.save();
  c.font = '600 13.5px "JetBrains Mono", monospace';
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  for (let i = 0; i < 3; i += 1) {
    const lx = 88 + i * 242;
    drawGlowDot(c, lx, legY, 5.2, bodyColors[i], isDark);
    c.fillStyle = theme.text;
    c.fillText(`m${i + 1} (${tb.bodies[i].name}) ${tb.bodies[i].m.toFixed(3)}`, lx + 13, legY);
  }
  c.fillStyle = theme.muted;
  c.textAlign = 'right';
  c.fillText(`Trail ${tb.trailLen} pts · ±${halfW.toFixed(2)}`, 1088, legY);
  c.restore();

  // RIGHT TOP CARD: Kinetic / Potential / Total Energy Balance Plot
  drawCardPanel(
    c,
    theme,
    1152,
    102,
    720,
    438,
    'Energy Balance K(t), U(t) & E(t)',
    `E = ${m.E.toFixed(3)}`,
    theme.amberSoft
  );

  const eRect = { x: 1266, y: 214, w: 576, h: 256 };
  const hist = tb.history;
  const tStart = hist.length > 0 ? hist[0].t : 0;
  const tEnd = Math.max(tStart + 2.0, hist.length > 0 ? hist[hist.length - 1].t : 2.0);
  let yLo = Infinity;
  let yHi = -Infinity;
  for (const pt of hist) {
    yLo = Math.min(yLo, pt.K, pt.U, pt.E);
    yHi = Math.max(yHi, pt.K, pt.U, pt.E);
  }
  if (!Number.isFinite(yLo) || !Number.isFinite(yHi) || yHi - yLo < 1e-6) {
    yLo = -0.5; yHi = 0.5;
  }
  const yPad = Math.max(0.004, (yHi - yLo) * 0.20);
  yLo -= yPad;
  yHi += yPad;
  const span = yHi - yLo;
  let yStep = 1.0;
  if (span > 6) yStep = 2.0;
  else if (span > 2.8) yStep = 1.0;
  else if (span > 1.2) yStep = 0.5;
  else if (span > 0.3) yStep = 0.1;
  else if (span > 0.08) yStep = 0.02;
  else yStep = 0.01;
  const yTicksRaw = [];
  for (let yv = Math.ceil(yLo / yStep) * yStep; yv <= yHi; yv += yStep) {
    yTicksRaw.push(Number(yv.toFixed(4)));
  }
  // Format ticks cleanly as strings when fine-scaled (e.g. Trojan preset)
  const yTicks = span < 0.3 ? yTicksRaw.map((v) => v.toFixed(3)) : yTicksRaw;
  const xStepE = (tEnd - tStart) > 8 ? 2.0 : 1.0;
  const xTicksE = [];
  for (let xv = Math.ceil(tStart / xStepE) * xStepE; xv <= tEnd; xv += xStepE) xTicksE.push(Number(xv.toFixed(1)));

  // Legend row cleanly above axes box
  c.save();
  c.font = '600 13.5px "JetBrains Mono", monospace';
  c.textAlign = 'left';
  c.textBaseline = 'bottom';
  c.fillStyle = theme.emerald;
  c.fillText(`━━ K = ${m.K.toFixed(3)}`, eRect.x, eRect.y - 10);
  c.fillStyle = theme.rose;
  c.fillText(`━━ U = ${m.U.toFixed(3)}`, eRect.x + 178, eRect.y - 10);
  c.fillStyle = theme.cyan;
  c.fillText(`━━ E = K+U = ${m.E.toFixed(3)}`, eRect.x + 356, eRect.y - 10);
  c.restore();

  drawAxesBox(c, theme, eRect, tStart, tEnd, yLo, yHi, xTicksE, yTicks, 'Simulation Time t', span < 0.3 ? '' : 'Energy');
  if (span < 0.3) {
    c.save();
    c.translate(eRect.x - 78, eRect.y + eRect.h / 2);
    c.rotate(-Math.PI / 2);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '600 17px Inter, sans-serif';
    c.fillStyle = theme.text;
    c.fillText('Energy', 0, 0);
    c.restore();
  }

  if (hist.length > 1) {
    const toEX = (tv) => eRect.x + ((tv - tStart) / Math.max(1e-6, tEnd - tStart)) * eRect.w;
    const toEY = (ev) => eRect.y + eRect.h - ((ev - yLo) / Math.max(1e-6, yHi - yLo)) * eRect.h;
    c.save();
    c.beginPath();
    c.rect(eRect.x, eRect.y, eRect.w, eRect.h);
    c.clip();
    drawGlowPath(c, hist.map((p) => [toEX(p.t), toEY(p.K)]), theme.emerald, 2.3, isDark, false);
    drawGlowPath(c, hist.map((p) => [toEX(p.t), toEY(p.U)]), theme.rose, 2.3, isDark, false);
    drawGlowPath(c, hist.map((p) => [toEX(p.t), toEY(p.E)]), theme.cyan, 2.6, isDark, false);
    c.restore();
  }

  // RIGHT BOTTOM CARD: Symplectic Energy Drift & Invariants
  drawCardPanel(
    c,
    theme,
    1152,
    564,
    720,
    442,
    'Symplectic Conservation & Drift',
    'log₁₀|ΔE/E₀|',
    theme.emerald
  );

  const dRect = { x: 1244, y: 660, w: 598, h: 170 };
  const logVals = hist.map((p) => Math.max(-14, Math.min(0, Math.log10(Math.max(1e-14, p.relDE)))));
  const dMax = Math.max(-2, Math.ceil((Math.max(-12, ...logVals) + 1) / 2) * 2);
  const dMin = Math.min(-12, Math.floor((Math.min(-6, ...logVals) - 1) / 2) * 2);
  const dTicks = [];
  for (let dv = dMin; dv <= dMax; dv += Math.max(2, Math.round((dMax - dMin) / 4))) dTicks.push(dv);

  drawAxesBox(c, theme, dRect, tStart, tEnd, dMin, dMax, xTicksE, dTicks, 'Simulation Time t', 'log₁₀|ΔE/E₀|');

  if (hist.length > 1) {
    const toDX = (tv) => dRect.x + ((tv - tStart) / Math.max(1e-6, tEnd - tStart)) * dRect.w;
    const toDY = (lv) => dRect.y + dRect.h - ((lv - dMin) / Math.max(1e-6, dMax - dMin)) * dRect.h;
    c.save();
    c.beginPath();
    c.rect(dRect.x, dRect.y, dRect.w, dRect.h);
    c.clip();
    drawGlowPath(c, hist.map((p, idx) => [toDX(p.t), toDY(logVals[idx])]), theme.amberSoft, 2.3, isDark, false);
    c.restore();
  }

  // Four crisp telemetry boxes at bottom of right bottom card
  const tbBoxes = [
    ['|ΔE/E₀| Max', tb.maxRelDE.toExponential(2), theme.emerald],
    ['Ang. Mom. L_z', `${m.lz >= 0 ? '+' : ''}${m.lz.toFixed(5)}`, theme.cyanSoft],
    ['|ΔL_z| Max', tb.maxDL.toExponential(1), theme.amberSoft],
    ['Total E₀', tb.e0.toFixed(5), theme.rose]
  ];
  tbBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 1173 + idx * 172;
    const by = 908;
    drawRoundRectPath(c, bx, by, 162, 72, 9);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 12px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 12, by + 23);
    c.font = '700 16px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 12, by + 50);
  });
}

// ---------------------------------------------------------------------------
// Model 22: 2D Metropolis Monte Carlo Ising Ferromagnet (48x48)
// ---------------------------------------------------------------------------
const ISING_TC = 2.0 / Math.log(1.0 + Math.SQRT2); // 2.269185314213022

function isingOnsagerM(tempRatio) {
  const T = Math.max(0.05, tempRatio * ISING_TC);
  if (T >= ISING_TC) return 0.0;
  const s = Math.sinh(2.0 / T);
  const val = 1.0 - 1.0 / (s * s * s * s);
  return val > 0 ? Math.pow(val, 0.125) : 0.0;
}

function isingBuildBoltzmannTable(is = state.ising_2d_phase_transition) {
  const T = Math.max(0.05, is.tempRatio * ISING_TC);
  const h = is.extField;
  for (let idx = 0; idx <= 8; idx += 1) {
    const sumNN = idx - 4; // -4..+4 (only even entries used, safe for all ints)
    const dEPos = 2.0 * (sumNN + h);   // flip +1 -> -1
    const dENeg = -2.0 * (sumNN + h);  // flip -1 -> +1
    is.boltzPos[idx] = dEPos <= 0 ? 1.0 : Math.exp(-dEPos / T);
    is.boltzNeg[idx] = dENeg <= 0 ? 1.0 : Math.exp(-dENeg / T);
  }
}

function isingComputeTotals(is = state.ising_2d_phase_transition) {
  const L = is.gridL;
  const sp = is.spins;
  const h = is.extField;
  let sumS = 0;
  let sumBond = 0;
  for (let r = 0; r < L; r += 1) {
    const rowOff = r * L;
    const downOff = ((r + 1) % L) * L;
    for (let col = 0; col < L; col += 1) {
      const s = sp[rowOff + col];
      sumS += s;
      const right = sp[rowOff + ((col + 1) % L)];
      const down = sp[downOff + col];
      sumBond += s * (right + down);
    }
  }
  const N = L * L;
  const m = sumS / N;
  const ePerSpin = (-sumBond - h * sumS) / N;
  return { m, ePerSpin };
}

function isingSweep(count = 1, recordStats = true) {
  const is = state.ising_2d_phase_transition;
  const L = is.gridL;
  const N = L * L;
  const sp = is.spins;
  const bp = is.boltzPos;
  const bn = is.boltzNeg;

  for (let sw = 0; sw < count; sw += 1) {
    for (let step = 0; step < N; step += 1) {
      const idx = (Math.random() * N) | 0;
      const r = (idx / L) | 0;
      const col = idx - r * L;
      const rUp = r === 0 ? L - 1 : r - 1;
      const rDn = r === L - 1 ? 0 : r + 1;
      const cLt = col === 0 ? L - 1 : col - 1;
      const cRt = col === L - 1 ? 0 : col + 1;
      const sumNN = sp[rUp * L + col] + sp[rDn * L + col] + sp[r * L + cLt] + sp[r * L + cRt];
      const s = sp[idx];
      const prob = s === 1 ? bp[sumNN + 4] : bn[sumNN + 4];
      if (prob >= 1.0 || Math.random() < prob) sp[idx] = -s;
    }
    is.sweeps += 1;
  }

  const tot = isingComputeTotals(is);
  is.mLive = tot.m;
  is.ePerSpin = tot.ePerSpin;

  if (recordStats) {
    is.mHistory.push(Math.abs(tot.m));
    if (is.mHistory.length > 180) is.mHistory.shift();

    // Rolling finite-size susceptibility χ = (N/T)(⟨|m|²⟩ - ⟨|m|⟩²)
    const win = Math.min(is.mHistory.length, 60);
    let s1 = 0;
    let s2 = 0;
    for (let k = is.mHistory.length - win; k < is.mHistory.length; k += 1) {
      const mv = is.mHistory[k];
      s1 += mv;
      s2 += mv * mv;
    }
    const meanAbs = s1 / Math.max(1, win);
    const varAbs = Math.max(0, s2 / Math.max(1, win) - meanAbs * meanAbs);
    const T = Math.max(0.05, is.tempRatio * ISING_TC);
    const chi = (N / T) * varAbs;
    is.mAbsMean = meanAbs;
    is.chiLive = chi;
    is.chiHistory.push(chi);
    if (is.chiHistory.length > 180) is.chiHistory.shift();

    // Record temperature curve sample when T slider moved or periodically
    if (is.samplesT.length === 0 || Math.abs(is.samplesT[is.samplesT.length - 1].tr - is.tempRatio) > 0.015 || is.sweeps % 40 === 0) {
      is.samplesT.push({ tr: is.tempRatio, mAbs: Math.abs(tot.m) });
      if (is.samplesT.length > 140) is.samplesT.shift();
    }
  }
}

function randomizeIsing(clearHistory = true) {
  const is = state.ising_2d_phase_transition;
  const N = is.gridL * is.gridL;
  for (let i = 0; i < N; i += 1) is.spins[i] = Math.random() < 0.5 ? 1 : -1;
  is.sweeps = 0;
  isingBuildBoltzmannTable(is);
  const tot = isingComputeTotals(is);
  is.mLive = tot.m;
  is.ePerSpin = tot.ePerSpin;
  is.chiLive = 0.0;
  is.mAbsMean = Math.abs(tot.m);
  if (clearHistory) {
    is.mHistory = [Math.abs(tot.m)];
    is.chiHistory = [0.0];
  }
}

function resetIsing(preWarm = true) {
  const is = state.ising_2d_phase_transition;
  isingBuildBoltzmannTable(is);
  const N = is.gridL * is.gridL;
  if (is.tempRatio < 0.90) {
    // Seed coherent domains so sub-critical phase matches Onsager smoothly
    const bias = Math.abs(is.extField) > 0.02 ? (is.extField > 0 ? 0.90 : 0.10) : 0.86;
    for (let i = 0; i < N; i += 1) is.spins[i] = Math.random() < bias ? 1 : -1;
  } else {
    for (let i = 0; i < N; i += 1) is.spins[i] = Math.random() < 0.5 ? 1 : -1;
  }
  is.sweeps = 0;
  is.mHistory = [];
  is.chiHistory = [];
  is.samplesT = [];
  if (preWarm) {
    // Pre-warm sweeps so the initial view shows authentic critical domains & live χ
    const warmBatches = 16;
    for (let b = 0; b < warmBatches; b += 1) isingSweep(5, true);
  } else {
    const tot = isingComputeTotals(is);
    is.mLive = tot.m;
    is.ePerSpin = tot.ePerSpin;
    is.mAbsMean = Math.abs(tot.m);
    is.chiLive = 0.0;
    is.mHistory.push(Math.abs(tot.m));
    is.chiHistory.push(0.0);
  }
}

function computeIsingMetrics(is = state.ising_2d_phase_transition) {
  const T = is.tempRatio * ISING_TC;
  const mExact = isingOnsagerM(is.tempRatio);
  const mAbs = Math.abs(is.mLive);
  let regime = 'Critical Fluctuations';
  if (Math.abs(is.extField) >= 0.08) regime = is.extField > 0 ? 'Field-Biased (+h)' : 'Field-Biased (−h)';
  else if (is.tempRatio < 0.92) regime = 'Ordered Ferromagnet';
  else if (is.tempRatio > 1.08) regime = 'Paramagnetic Disorder';
  return { T, mExact, mAbs, regime };
}

function renderIsing(c, theme) {
  const is = state.ising_2d_phase_transition;
  const m = computeIsingMetrics(is);
  const isDark = theme.isDark;
  const L = is.gridL;

  drawStudioChrome(
    c,
    theme,
    MODEL_META.ising_2d_phase_transition.tag,
    `T/T_c = ${is.tempRatio.toFixed(2)}  ·  |M| = ${m.mAbs.toFixed(3)}  ·  χ = ${is.chiLive.toFixed(1)}  ·  ${m.regime}`,
    `2D Ising 48×48 (J=1) · T_c = 2/ln(1+√2) ≈ ${ISING_TC.toFixed(6)} · T = ${m.T.toFixed(3)} · h = ${is.extField >= 0 ? '+' : ''}${is.extField.toFixed(2)} · Sweeps = ${is.sweeps}`
  );

  // LEFT MAIN CARD: 48x48 Spin-Domain Heatmap
  drawCardPanel(
    c,
    theme,
    48,
    102,
    920,
    904,
    '48×48 Periodic Spin Lattice',
    `E/N = ${is.ePerSpin.toFixed(3)} · ${is.sweeps} sweeps`,
    theme.cyan
  );

  if (!is.fieldCanvas) {
    is.fieldCanvas = document.createElement('canvas');
    is.fieldCanvas.width = L;
    is.fieldCanvas.height = L;
    is.fieldCtx = is.fieldCanvas.getContext('2d');
    is.fieldImg = is.fieldCtx.createImageData(L, L);
  }
  const img = is.fieldImg.data;
  const upRGB = isDark ? [56, 189, 248] : [15, 76, 129];      // Vivid cyan (dark) / editorial navy (paper)
  const dnRGB = isDark ? [15, 23, 42] : [234, 179, 8];        // Deep slate (dark) / warm gold-amber (paper)
  const dnAlt = isDark ? [245, 158, 11] : [217, 119, 6];
  // Use crisp two-tone complementary pair for unmistakable domain walls in both themes
  const posCol = upRGB;
  const negCol = isDark ? [19, 30, 58] : [245, 224, 176];
  const sp = is.spins;
  for (let i = 0; i < L * L; i += 1) {
    const p = i * 4;
    const isUp = sp[i] === 1;
    img[p] = isUp ? posCol[0] : negCol[0];
    img[p + 1] = isUp ? posCol[1] : negCol[1];
    img[p + 2] = isUp ? posCol[2] : negCol[2];
    img[p + 3] = 255;
  }
  // Subtle highlight on domain boundary cells (where a spin disagrees with neighbors)
  void dnRGB; void dnAlt;
  is.fieldCtx.putImageData(is.fieldImg, 0, 0);

  const lSize = 744;
  const lx = 136;
  const ly = 186;
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(is.fieldCanvas, lx, ly, lSize, lSize);
  c.strokeStyle = theme.border;
  c.lineWidth = 2;
  c.strokeRect(lx, ly, lSize, lSize);
  c.restore();

  // Bottom swatch legend strip inside left card
  const swY = 964;
  c.fillStyle = `rgb(${posCol[0]},${posCol[1]},${posCol[2]})`;
  c.fillRect(136, swY - 9, 18, 18);
  c.strokeStyle = theme.border;
  c.strokeRect(136, swY - 9, 18, 18);
  c.font = '600 14.5px "JetBrains Mono", monospace';
  c.fillStyle = theme.text;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('s = +1 (↑)', 162, swY);

  c.fillStyle = `rgb(${negCol[0]},${negCol[1]},${negCol[2]})`;
  c.fillRect(306, swY - 9, 18, 18);
  c.strokeStyle = theme.border;
  c.strokeRect(306, swY - 9, 18, 18);
  c.fillStyle = theme.text;
  c.fillText('s = −1 (↓)', 332, swY);

  c.fillStyle = theme.muted;
  c.textAlign = 'right';
  c.fillText(`Periodic BC · N = ${L * L} spins · M = ${is.mLive >= 0 ? '+' : ''}${is.mLive.toFixed(3)}`, lx + lSize, swY);

  // RIGHT TOP CARD: Onsager Exact M_exact(T) vs Live |M|
  drawCardPanel(
    c,
    theme,
    992,
    102,
    880,
    438,
    'Onsager Exact M(T) vs Live |M|',
    `T_c = ${ISING_TC.toFixed(4)}`,
    theme.emerald
  );

  const mRect = { x: 1084, y: 214, w: 756, h: 256 };
  const tMinP = 0.4;
  const tMaxP = 2.0;
  drawAxesBox(
    c,
    theme,
    mRect,
    tMinP,
    tMaxP,
    0.0,
    1.05,
    [0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0],
    [0.0, 0.2, 0.4, 0.6, 0.8, 1.0],
    'Reduced Temperature  T / T_c',
    '|M|'
  );

  // Legend row above axes
  c.save();
  c.font = '600 13.5px "JetBrains Mono", monospace';
  c.textAlign = 'left';
  c.textBaseline = 'bottom';
  c.fillStyle = theme.cyan;
  c.fillText('━━ Onsager Exact (h=0)', mRect.x, mRect.y - 10);
  c.fillStyle = theme.emerald;
  c.fillText(`● Live |M| = ${m.mAbs.toFixed(3)}`, mRect.x + 250, mRect.y - 10);
  c.fillStyle = theme.amberSoft;
  c.fillText('┊ Critical T_c = 1.00', mRect.x + 480, mRect.y - 10);
  c.restore();

  const toMX = (tr) => mRect.x + ((tr - tMinP) / (tMaxP - tMinP)) * mRect.w;
  const toMY = (mv) => mRect.y + mRect.h - (mv / 1.05) * mRect.h;

  // Vertical dashed T_c line
  const tcX = toMX(1.0);
  c.save();
  c.strokeStyle = theme.amberSoft;
  c.lineWidth = 1.8;
  c.setLineDash([7, 6]);
  c.beginPath();
  c.moveTo(tcX, mRect.y);
  c.lineTo(tcX, mRect.y + mRect.h);
  c.stroke();
  c.setLineDash([]);
  c.restore();

  // Exact Onsager spontaneous magnetization curve
  const onsPts = [];
  for (let k = 0; k <= 160; k += 1) {
    const tr = tMinP + (k / 160) * (tMaxP - tMinP);
    onsPts.push([toMX(tr), toMY(isingOnsagerM(tr))]);
  }
  drawGlowPath(c, onsPts, theme.cyan, 2.8, isDark, false);

  // Historical samples collected as temperature changes
  for (const s of is.samplesT) {
    const sx = toMX(Math.max(tMinP, Math.min(tMaxP, s.tr)));
    const sy = toMY(Math.max(0, Math.min(1.04, s.mAbs)));
    c.fillStyle = isDark ? 'rgba(52, 211, 153, 0.35)' : 'rgba(11, 99, 67, 0.30)';
    c.beginPath();
    c.arc(sx, sy, 3.2, 0, Math.PI * 2);
    c.fill();
  }

  // Current (T/T_c, M_exact) dot + (T/T_c, |M|) glowing marker
  const curX = toMX(Math.max(tMinP, Math.min(tMaxP, is.tempRatio)));
  c.strokeStyle = isDark ? 'rgba(248,250,252,0.22)' : 'rgba(15,23,42,0.20)';
  c.lineWidth = 1.2;
  c.setLineDash([4, 4]);
  c.beginPath();
  c.moveTo(curX, mRect.y);
  c.lineTo(curX, mRect.y + mRect.h);
  c.stroke();
  c.setLineDash([]);

  drawGlowDot(c, curX, toMY(m.mExact), 5.5, theme.cyan, isDark);
  drawGlowDot(c, curX, toMY(Math.min(1.04, m.mAbs)), 8, theme.emerald, isDark);

  // RIGHT BOTTOM CARD: Live |M|(t) & Susceptibility χ(t) Time-Series + Telemetry Boxes
  drawCardPanel(
    c,
    theme,
    992,
    564,
    880,
    442,
    'Magnetization |M|(t) & Susceptibility χ(t)',
    `h = ${is.extField >= 0 ? '+' : ''}${is.extField.toFixed(2)}`,
    theme.amberSoft
  );

  const sRect = { x: 1084, y: 672, w: 716, h: 158 };
  const nHist = Math.max(10, is.mHistory.length);
  const chiMax = Math.max(4.0, ...is.chiHistory) * 1.15;

  // Compact legend cleanly above bottom-right plot
  c.save();
  c.font = '600 13px "JetBrains Mono", monospace';
  c.textAlign = 'left';
  c.textBaseline = 'bottom';
  c.fillStyle = theme.emerald;
  c.fillText('━━ |M|(t)', sRect.x, sRect.y - 8);
  c.fillStyle = theme.cyanSoft;
  c.fillText('┄┄ ⟨|M|⟩ mean', sRect.x + 124, sRect.y - 8);
  c.fillStyle = theme.amberSoft;
  c.fillText('━━ χ(t) susceptibility', sRect.x + 286, sRect.y - 8);
  c.restore();

  drawAxesBox(
    c,
    theme,
    sRect,
    0,
    Math.max(60, nHist - 1),
    0.0,
    1.05,
    [0, 45, 90, 135, 180].filter((v) => v <= Math.max(60, nHist - 1)),
    [0.0, 0.5, 1.0],
    'Recent Measurement Window (samples)',
    '|M|'
  );

  // Secondary right axis labels for susceptibility χ
  c.font = '500 13.5px "JetBrains Mono", monospace';
  c.fillStyle = theme.amberSoft;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(chiMax.toFixed(1), sRect.x + sRect.w + 8, sRect.y + 4);
  c.fillText((chiMax * 0.5).toFixed(1), sRect.x + sRect.w + 8, sRect.y + sRect.h * 0.5);
  c.fillText('0.0', sRect.x + sRect.w + 8, sRect.y + sRect.h - 4);
  c.save();
  c.translate(sRect.x + sRect.w + 58, sRect.y + sRect.h * 0.5);
  c.rotate(Math.PI / 2);
  c.textAlign = 'center';
  c.font = '600 15px Inter, sans-serif';
  c.fillText('χ', 0, 0);
  c.restore();

  if (is.mHistory.length > 1) {
    const xDenom = Math.max(60, nHist - 1);
    const toSXt = (idx) => sRect.x + (idx / xDenom) * sRect.w;
    const toSM = (mv) => sRect.y + sRect.h - (Math.min(1.05, mv) / 1.05) * sRect.h;
    const toSC = (cv) => sRect.y + sRect.h - (Math.min(chiMax, cv) / chiMax) * sRect.h;
    drawGlowPath(c, is.chiHistory.map((v, i) => [toSXt(i), toSC(v)]), theme.amberSoft, 2.2, isDark, false);
    drawGlowPath(c, is.mHistory.map((v, i) => [toSXt(i), toSM(v)]), theme.emerald, 2.6, isDark, false);
    // Dashed running mean |M|
    c.save();
    c.strokeStyle = theme.cyanSoft;
    c.lineWidth = 1.5;
    c.setLineDash([6, 5]);
    c.beginPath();
    c.moveTo(sRect.x, toSM(is.mAbsMean));
    c.lineTo(sRect.x + sRect.w, toSM(is.mAbsMean));
    c.stroke();
    c.restore();
  }

  // Four crisp telemetry boxes at bottom of right bottom card
  const isBoxes = [
    ['Live |M| (⟨|M|⟩)', `${m.mAbs.toFixed(3)} (${is.mAbsMean.toFixed(2)})`, theme.emerald],
    ['Onsager M_exact', `${m.mExact.toFixed(4)}${Math.abs(is.extField) > 0.01 ? '*' : ''}`, theme.cyanSoft],
    ['Susceptibility χ', is.chiLive.toFixed(2), theme.amberSoft],
    ['Energy E / N', is.ePerSpin.toFixed(3), theme.rose]
  ];
  isBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 1019 + idx * 211;
    const by = 908;
    drawRoundRectPath(c, bx, by, 201, 72, 9);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.stroke();
    c.font = '600 12px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(lbl, bx + 12, by + 23);
    c.font = '700 16px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 12, by + 50);
  });
}

// ---------------------------------------------------------------------------
// MODEL 23: Foucault Pendulum & Rotating-Frame Coriolis Precession
// ---------------------------------------------------------------------------
const EARTH_OMEGA_RAD_S = 7.2921159e-5;
const FOUCAULT_OMEGA_EFF = 0.095; // Scaled for clear live rosette precession while honoring exact sin(φ) law
const FOUCAULT_PRESETS = [
  { name: 'Paris Panthéon', lat: 48.86 },
  { name: 'Equator (Quito)', lat: 0.0 },
  { name: 'Sydney', lat: -33.87 },
  { name: 'North Pole', lat: 90.0 },
  { name: 'Tokyo', lat: 35.68 },
  { name: 'South Pole', lat: -90.0 }
];

function computeFoucaultMetrics(fp = state.foucault_pendulum_coriolis) {
  const phiRad = (fp.latDeg * Math.PI) / 180;
  const sinPhi = Math.sin(phiRad);
  const absSin = Math.abs(sinPhi);
  const omegaZReal = EARTH_OMEGA_RAD_S * sinPhi;
  const omegaZEff = FOUCAULT_OMEGA_EFF * sinPhi;
  const periodHours = absSin < 0.008 ? Infinity : 24.0 / absSin;
  const degPerHour = 15.0 * sinPhi;
  const hemisphere = Math.abs(fp.latDeg) < 0.5
    ? 'Equator (No Precession)'
    : (fp.latDeg > 0 ? 'Northern · CW Precession' : 'Southern · CCW Precession');
  // Coriolis acceleration vector a_c = (2 ω_z v_y, -2 ω_z v_x)
  const acx = 2 * omegaZEff * fp.vy;
  const acy = -2 * omegaZEff * fp.vx;
  const coriolisMag = Math.hypot(acx, acy);
  const swingAngle = Math.atan2(fp.y, fp.x);
  return { phiRad, sinPhi, absSin, omegaZReal, omegaZEff, periodHours, degPerHour, hemisphere, acx, acy, coriolisMag, swingAngle };
}

function resetFoucault(preWarm = true) {
  const fp = state.foucault_pendulum_coriolis;
  fp.x = 0.92;
  fp.y = 0.0;
  fp.vx = 0.0;
  fp.vy = 0.0;
  fp.simTime = 0.0;
  fp.trail = [[fp.x, fp.y]];
  fp.trailAccum = 0.0;
  if (preWarm) {
    // Pre-warm enough swings so the initial frame immediately reveals the rosette petals
    for (let s = 0; s < 560; s += 1) stepFoucault(0.05, true);
  }
}

function stepFoucault(dtSec, ignoreScale = false) {
  const fp = state.foucault_pendulum_coriolis;
  const totalDt = Math.min(0.12, dtSec * (ignoreScale ? 1.0 : fp.speedScale * 2.4));
  if (totalDt <= 0) return;

  const wz = FOUCAULT_OMEGA_EFF * Math.sin((fp.latDeg * Math.PI) / 180);
  const w0sq = 1.0;
  const nSub = Math.max(1, Math.ceil(totalDt / 0.02));
  const h = totalDt / nSub;

  const deriv = (x, y, vx, vy) => [
    vx,
    vy,
    -w0sq * x + 2 * wz * vy,
    -w0sq * y - 2 * wz * vx
  ];

  for (let i = 0; i < nSub; i += 1) {
    const k1 = deriv(fp.x, fp.y, fp.vx, fp.vy);
    const k2 = deriv(fp.x + 0.5 * h * k1[0], fp.y + 0.5 * h * k1[1], fp.vx + 0.5 * h * k1[2], fp.vy + 0.5 * h * k1[3]);
    const k3 = deriv(fp.x + 0.5 * h * k2[0], fp.y + 0.5 * h * k2[1], fp.vx + 0.5 * h * k2[2], fp.vy + 0.5 * h * k2[3]);
    const k4 = deriv(fp.x + h * k3[0], fp.y + h * k3[1], fp.vx + h * k3[2], fp.vy + h * k3[3]);
    fp.x += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    fp.y += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    fp.vx += (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
    fp.vy += (h / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
  }
  fp.simTime += totalDt;

  fp.trailAccum += totalDt;
  if (fp.trailAccum >= 0.045) {
    fp.trailAccum = 0.0;
    fp.trail.push([fp.x, fp.y]);
    while (fp.trail.length > fp.trailLen) fp.trail.shift();
  }
}

function renderFoucault(c, theme) {
  const fp = state.foucault_pendulum_coriolis;
  if (!fp.trail || fp.trail.length < 2) resetFoucault(true);
  const m = computeFoucaultMetrics(fp);
  const isDark = theme.isDark;
  const tStr = Number.isFinite(m.periodHours) ? `${m.periodHours.toFixed(2)} h` : '∞ (no precession)';

  drawStudioChrome(
    c,
    theme,
    MODEL_META.foucault_pendulum_coriolis.tag,
    `φ = ${fp.latDeg >= 0 ? '+' : ''}${fp.latDeg.toFixed(1)}°  ·  T = ${tStr}  ·  ${m.hemisphere}`,
    `Rotating-Frame EOM: ẍ = −ω₀²x + 2ω_z ẏ,  ÿ = −ω₀²y − 2ω_z ẋ  ·  ω_z = Ω sin φ = ${(m.omegaZReal * 1e5).toFixed(3)}×10⁻⁵ rad/s  ·  F_c = −2m(Ω × v)`
  );

  // LEFT MAIN CARD: Rosette Precession Stage
  drawCardPanel(
    c,
    theme,
    48,
    102,
    1040,
    904,
    'Rotating-Frame Precession Rosette & Coriolis Force',
    `Drift = ${m.degPerHour >= 0 ? '+' : ''}${m.degPerHour.toFixed(2)}°/h`,
    theme.cyan
  );

  const stage = { x: 84, y: 184, w: 968, h: 774 };
  c.save();
  drawRoundRectPath(c, stage.x, stage.y, stage.w, stage.h, 12);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.clip();

  const cx = stage.x + stage.w / 2;
  const cy = stage.y + stage.h / 2;
  const rad = Math.min(stage.w, stage.h) * 0.42;

  // Concentric compass dial
  for (let i = 1; i <= 4; i += 1) {
    c.beginPath();
    c.arc(cx, cy, rad * (i / 4), 0, Math.PI * 2);
    c.strokeStyle = i === 4 ? theme.axis : theme.grid;
    c.lineWidth = i === 4 ? 2 : 1.2;
    c.stroke();
  }
  for (let deg = 0; deg < 360; deg += 15) {
    const a = (deg * Math.PI) / 180;
    const inner = deg % 90 === 0 ? rad * 0.89 : (deg % 45 === 0 ? rad * 0.93 : rad * 0.96);
    c.beginPath();
    c.moveTo(cx + inner * Math.cos(a), cy + inner * Math.sin(a));
    c.lineTo(cx + rad * Math.cos(a), cy + rad * Math.sin(a));
    c.strokeStyle = deg % 90 === 0 ? theme.muted : theme.axis;
    c.lineWidth = deg % 90 === 0 ? 2 : 1;
    c.stroke();
  }
  c.font = '700 18px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('N', cx, cy - rad - 24);
  c.fillText('S', cx, cy + rad + 24);
  c.fillText('E', cx + rad + 26, cy);
  c.fillText('W', cx - rad - 26, cy);

  // Instantaneous precession plane axis
  const planeAng = -m.omegaZEff * fp.simTime;
  c.save();
  c.setLineDash([8, 8]);
  c.strokeStyle = isDark ? 'rgba(125,211,252,0.35)' : 'rgba(15,76,129,0.35)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(cx - rad * 1.03 * Math.cos(planeAng), cy + rad * 1.03 * Math.sin(planeAng));
  c.lineTo(cx + rad * 1.03 * Math.cos(planeAng), cy - rad * 1.03 * Math.sin(planeAng));
  c.stroke();
  c.restore();

  // Precession direction arc arrow
  if (Math.abs(m.sinPhi) > 0.02) {
    const dirCW = m.sinPhi > 0; // Northern hemisphere precesses clockwise looking down
    c.save();
    c.strokeStyle = theme.amberSoft;
    c.lineWidth = 2.6;
    const startA = -Math.PI * 0.65;
    const endA = dirCW ? -Math.PI * 0.35 : -Math.PI * 0.95;
    c.beginPath();
    c.arc(cx, cy, rad + 42, startA, endA, !dirCW);
    c.stroke();
    const tipX = cx + (rad + 42) * Math.cos(endA);
    const tipY = cy + (rad + 42) * Math.sin(endA);
    const tanA = endA + (dirCW ? Math.PI / 2 : -Math.PI / 2);
    c.fillStyle = theme.amberSoft;
    c.beginPath();
    c.moveTo(tipX, tipY);
    c.lineTo(tipX - 11 * Math.cos(tanA - 0.5), tipY - 11 * Math.sin(tanA - 0.5));
    c.lineTo(tipX - 11 * Math.cos(tanA + 0.5), tipY - 11 * Math.sin(tanA + 0.5));
    c.closePath();
    c.fill();
    c.font = '600 13px Inter, sans-serif';
    c.textAlign = 'center';
    c.fillText(dirCW ? 'CW Precession' : 'CCW Precession', cx, cy - rad - 54);
    c.restore();
  }

  // Glowing rosette trail with cyan -> amber age fade
  const nTrail = fp.trail.length;
  for (let i = 1; i < nTrail; i += 1) {
    const t = i / nTrail;
    const [x0, y0] = fp.trail[i - 1];
    const [x1, y1] = fp.trail[i];
    const sx0 = cx + x0 * rad * 0.96;
    const sy0 = cy - y0 * rad * 0.96;
    const sx1 = cx + x1 * rad * 0.96;
    const sy1 = cy - y1 * rad * 0.96;
    c.beginPath();
    c.moveTo(sx0, sy0);
    c.lineTo(sx1, sy1);
    const alpha = 0.08 + 0.88 * Math.pow(t, 1.35);
    if (isDark) {
      const r = Math.round(56 + (245 - 56) * t * 0.65);
      const g = Math.round(189 + (158 - 189) * t * 0.35);
      const b = Math.round(248 + (11 - 248) * t * 0.65);
      c.strokeStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
    } else {
      const r = Math.round(15 + (180 - 15) * t * 0.65);
      const g = Math.round(76 + (83 - 76) * t * 0.45);
      const b = Math.round(129 + (9 - 129) * t * 0.65);
      c.strokeStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
    }
    c.lineWidth = 1.4 + t * 2.2;
    c.stroke();
  }

  // Suspension cable + bob
  const bobX = cx + fp.x * rad * 0.96;
  const bobY = cy - fp.y * rad * 0.96;
  c.beginPath();
  c.moveTo(cx, cy);
  c.lineTo(bobX, bobY);
  c.strokeStyle = isDark ? 'rgba(248,250,252,0.4)' : 'rgba(15,23,42,0.35)';
  c.lineWidth = 2;
  c.stroke();

  // Animated Velocity vector v (emerald) and Coriolis Force vector F_c (amber)
  const vScale = 95;
  const cScale = 820;
  drawCanvasArrow(c, bobX, bobY, bobX + fp.vx * vScale, bobY - fp.vy * vScale, theme.emerald, 3, 11);
  if (Math.hypot(m.acx, m.acy) > 0.002) {
    const fcX = bobX + Math.max(-140, Math.min(140, m.acx * cScale));
    const fcY = bobY - Math.max(-140, Math.min(140, m.acy * cScale));
    drawCanvasArrow(c, bobX, bobY, fcX, fcY, theme.amber, 4, 14);
    c.font = '700 14px "JetBrains Mono", monospace';
    c.fillStyle = theme.amberSoft;
    c.textAlign = 'left';
    c.fillText('F_c', fcX + 8, fcY - 6);
  }

  // Bob glow & sphere
  const bobGlow = c.createRadialGradient(bobX, bobY, 2, bobX, bobY, 34);
  bobGlow.addColorStop(0, isDark ? 'rgba(56,189,248,0.8)' : 'rgba(15,76,129,0.55)');
  bobGlow.addColorStop(1, 'rgba(56,189,248,0)');
  c.fillStyle = bobGlow;
  c.beginPath();
  c.arc(bobX, bobY, 34, 0, Math.PI * 2);
  c.fill();

  c.beginPath();
  c.arc(bobX, bobY, 12, 0, Math.PI * 2);
  c.fillStyle = theme.cyanSoft;
  c.fill();
  c.lineWidth = 2.5;
  c.strokeStyle = theme.text;
  c.stroke();

  // Pivot dot
  c.beginPath();
  c.arc(cx, cy, 5, 0, Math.PI * 2);
  c.fillStyle = theme.muted;
  c.fill();

  // Legend pill in corner
  c.font = '600 13px "JetBrains Mono", monospace';
  c.textAlign = 'left';
  c.fillStyle = theme.emerald;
  c.fillText('● v (bob velocity)', stage.x + 22, stage.y + 28);
  c.fillStyle = theme.amberSoft;
  c.fillText('● F_c = −2m(Ω × v) (Coriolis)', stage.x + 22, stage.y + 50);

  c.restore();

  // RIGHT TOP CARD: Earth Latitude Globe Schematic
  drawCardPanel(
    c,
    theme,
    1116,
    102,
    756,
    438,
    'Earth Latitude Geometry (ω_z = Ω sin φ)',
    `sin φ = ${m.sinPhi >= 0 ? '+' : ''}${m.sinPhi.toFixed(3)}`,
    theme.amber
  );

  const gcx = 1315;
  const gcy = 335;
  const gr = 148;
  // Globe circle
  const gGrad = c.createRadialGradient(gcx - 42, gcy - 42, 16, gcx, gcy, gr);
  gGrad.addColorStop(0, isDark ? '#16305c' : '#e0edf8');
  gGrad.addColorStop(1, isDark ? '#070f22' : '#c7d9ea');
  c.beginPath();
  c.arc(gcx, gcy, gr, 0, Math.PI * 2);
  c.fillStyle = gGrad;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = theme.axis;
  c.stroke();

  // Equator ellipse
  c.beginPath();
  c.ellipse(gcx, gcy, gr, 28, 0, 0, Math.PI * 2);
  c.strokeStyle = isDark ? 'rgba(148,163,184,0.45)' : 'rgba(71,85,105,0.45)';
  c.lineWidth = 1.6;
  c.setLineDash([5, 5]);
  c.stroke();
  c.setLineDash([]);

  // Latitude ring at φ
  const latY = gcy - gr * Math.sin(m.phiRad);
  const latRx = gr * Math.cos(m.phiRad);
  c.beginPath();
  c.ellipse(gcx, latY, Math.max(2, latRx), Math.max(1, 22 * Math.cos(m.phiRad)), 0, 0, Math.PI * 2);
  c.strokeStyle = theme.cyan;
  c.lineWidth = 2.2;
  c.stroke();

  // Spin axis Ω
  drawCanvasArrow(c, gcx, gcy + gr + 22, gcx, gcy - gr - 38, theme.emerald, 3, 12);
  c.font = '700 15px "JetBrains Mono", monospace';
  c.fillStyle = theme.emerald;
  c.textAlign = 'left';
  c.fillText('Ω', gcx + 12, gcy - gr - 30);

  // Observer point on globe surface & local zenith ẑ
  const px = gcx + latRx;
  const py = latY;
  c.beginPath();
  c.moveTo(gcx, gcy);
  c.lineTo(px, py);
  c.strokeStyle = theme.amberSoft;
  c.lineWidth = 2;
  c.stroke();
  const zx = px + 68 * Math.cos(m.phiRad);
  const zy = py - 68 * Math.sin(m.phiRad);
  drawCanvasArrow(c, px, py, zx, zy, theme.cyanSoft, 3, 11);
  c.fillStyle = theme.cyanSoft;
  c.fillText('ẑ', zx + 8, zy - 4);
  c.beginPath();
  c.arc(px, py, 7, 0, Math.PI * 2);
  c.fillStyle = theme.amber;
  c.fill();

  // Right-side numeric callout boxes inside globe card
  const fpStats = [
    ['Latitude φ', `${fp.latDeg >= 0 ? '+' : ''}${fp.latDeg.toFixed(2)}°`, theme.cyanSoft],
    ['Precession T', tStr, theme.amberSoft],
    ['ω_z = Ω sin φ', `${(m.omegaZReal * 1e5).toFixed(3)}×10⁻⁵ s⁻¹`, theme.emerald],
    ['|a_c| Live', `${m.coriolisMag.toFixed(4)} u/s²`, theme.rose]
  ];
  fpStats.forEach(([lbl, val, col], idx) => {
    const bx = 1525;
    const by = 186 + idx * 78;
    drawRoundRectPath(c, bx, by, 315, 66, 9);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.lineWidth = 1.4;
    c.stroke();
    c.font = '600 12px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.fillText(lbl, bx + 14, by + 21);
    c.font = '700 18px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 14, by + 46);
  });

  // RIGHT BOTTOM CARD: Analytic Precession Period T(φ) = 24h / |sin φ|
  drawCardPanel(
    c,
    theme,
    1116,
    568,
    756,
    438,
    'Precession Period T(φ) = 24h/|sin φ|',
    'Pole: 24h · Eq: ∞',
    theme.emerald
  );

  const pRect = { x: 1184, y: 650, w: 650, h: 280 };
  drawRoundRectPath(c, pRect.x, pRect.y, pRect.w, pRect.h, 8);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.4;
  c.stroke();

  const toPX = (lat) => pRect.x + ((lat + 90) / 180) * pRect.w;
  const maxTHours = 120;
  const toPY = (hrs) => pRect.y + pRect.h - (Math.min(maxTHours, hrs) / maxTHours) * (pRect.h - 20) - 10;

  // Grid lines
  c.font = '600 11px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'right';
  for (const hTick of [24, 48, 72, 96, 120]) {
    const yy = toPY(hTick);
    c.beginPath();
    c.moveTo(pRect.x, yy);
    c.lineTo(pRect.x + pRect.w, yy);
    c.strokeStyle = theme.grid;
    c.lineWidth = 1;
    c.stroke();
    c.fillText(`${hTick}h`, pRect.x - 10, yy + 4);
  }
  c.textAlign = 'center';
  for (const lTick of [-90, -60, -30, 0, 30, 60, 90]) {
    const xx = toPX(lTick);
    c.beginPath();
    c.moveTo(xx, pRect.y);
    c.lineTo(xx, pRect.y + pRect.h);
    c.strokeStyle = lTick === 0 ? theme.axis : theme.grid;
    c.lineWidth = lTick === 0 ? 1.8 : 1;
    c.stroke();
    c.fillText(`${lTick}°`, xx, pRect.y + pRect.h + 20);
  }

  // Two branches of T(φ) = 24 / |sin φ|
  for (const [lMin, lMax] of [[-90, -11], [11, 90]]) {
    c.beginPath();
    for (let k = 0; k <= 80; k += 1) {
      const lat = lMin + ((lMax - lMin) * k) / 80;
      const hrs = 24 / Math.abs(Math.sin((lat * Math.PI) / 180));
      const xx = toPX(lat);
      const yy = toPY(hrs);
      if (k === 0) c.moveTo(xx, yy);
      else c.lineTo(xx, yy);
    }
    c.strokeStyle = theme.cyan;
    c.lineWidth = 3;
    c.stroke();
  }

  // Live cursor marker
  const curX = toPX(fp.latDeg);
  const curY = Number.isFinite(m.periodHours) ? toPY(m.periodHours) : pRect.y + 12;
  c.beginPath();
  c.arc(curX, curY, 9, 0, Math.PI * 2);
  c.fillStyle = theme.amber;
  c.fill();
  c.lineWidth = 2.5;
  c.strokeStyle = theme.text;
  c.stroke();

  c.font = '600 12px Inter, sans-serif';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.fillText('Latitude φ (Southern ← Equator → Northern)', pRect.x + pRect.w / 2, pRect.y + pRect.h + 44);
}

// ---------------------------------------------------------------------------
// MODEL 24: 2D Navier-Stokes Kármán Vortex Street (D2Q9 Lattice-Boltzmann)
// ---------------------------------------------------------------------------
const LBM_EX = [0, 1, 0, -1, 0, 1, -1, -1, 1];
const LBM_EY = [0, 0, 1, 0, -1, 1, 1, -1, -1];
const LBM_W = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36];
const LBM_OPP = [0, 3, 4, 1, 2, 7, 8, 5, 6];

function lbmEq(w, rho, ux, uy, ex, ey, uSq) {
  const eu = ex * ux + ey * uy;
  return w * rho * (1 + 3 * eu + 4.5 * eu * eu - 1.5 * uSq);
}

function lbmStrouhalRoshko(re) {
  if (re < 47) return 0.0;
  return Math.max(0.0, 0.2731 - 1.1129 / Math.sqrt(re) + 0.4821 / re);
}

function resetKarmanVortex(preWarm = true) {
  const kv = state.navier_stokes_karman_vortex;
  const { nx, ny, cx, cy, r, u0 } = kv;
  const n = nx * ny;
  if (!kv.f || kv.f.length !== n * 9) {
    kv.f = new Float32Array(n * 9);
    kv.fNew = new Float32Array(n * 9);
    kv.ux = new Float32Array(n);
    kv.uy = new Float32Array(n);
    kv.rho = new Float32Array(n);
    kv.vort = new Float32Array(n);
    kv.solid = new Uint8Array(n);
  }
  kv.stepCount = 0;
  kv.probeHistory = [];
  kv.lastCrossStep = -1;
  kv.measuredFreq = 0.0;
  kv.measuredSt = 0.0;

  for (let y = 0; y < ny; y += 1) {
    for (let x = 0; x < nx; x += 1) {
      const idx = y * nx + x;
      const dx = x - cx;
      const dy = y - cy;
      kv.solid[idx] = (dx * dx + dy * dy <= r * r) ? 1 : 0;
      const pert = 0.012 * Math.sin((y / ny) * Math.PI * 2) * Math.exp(-Math.abs(x - cx - 10) / 14);
      const ux = kv.solid[idx] ? 0 : u0;
      const uy = kv.solid[idx] ? 0 : pert;
      const rho = 1.0;
      const uSq = ux * ux + uy * uy;
      kv.ux[idx] = ux;
      kv.uy[idx] = uy;
      kv.rho[idx] = rho;
      kv.vort[idx] = 0;
      for (let q = 0; q < 9; q += 1) {
        kv.f[idx * 9 + q] = lbmEq(LBM_W[q], rho, ux, uy, LBM_EX[q], LBM_EY[q], uSq);
      }
    }
  }
  if (preWarm) {
    stepKarmanVortex(480);
  }
}

function stepKarmanVortex(numSteps = 6) {
  const kv = state.navier_stokes_karman_vortex;
  if (!kv.f) resetKarmanVortex(false);
  const { nx, ny, cx, cy, r, u0 } = kv;
  const D = 2 * r;
  const nu = (u0 * D) / Math.max(15, kv.reynolds);
  const tau = Math.max(0.512, Math.min(2.0, 3 * nu + 0.5));
  const invTau = 1.0 / tau;
  let f = kv.f;
  let fNew = kv.fNew;
  const solid = kv.solid;
  const uxArr = kv.ux;
  const uyArr = kv.uy;
  const rhoArr = kv.rho;
  const probeIdx = cy * nx + Math.min(nx - 6, cx + 26);
  let prevProbeUy = uyArr[probeIdx];

  for (let s = 0; s < numSteps; s += 1) {
    const kickActive = kv.stepCount < 220 && kv.reynolds >= 45;
    const kickPhase = Math.sin(kv.stepCount * 0.085);
    const inletU = u0 * (0.65 + 0.35 * Math.min(1.0, kv.stepCount / 60));
    const inletUSq = inletU * inletU;
    // 1. Macroscopic moments + BGK collision + streaming push
    for (let y = 0; y < ny; y += 1) {
      for (let x = 0; x < nx; x += 1) {
        const idx = y * nx + x;
        const base = idx * 9;
        if (solid[idx]) {
          // Bounce-back inside obstacle
          for (let q = 0; q < 9; q += 1) {
            const x2 = x + LBM_EX[q];
            const y2 = y + LBM_EY[q];
            if (x2 >= 0 && x2 < nx && y2 >= 0 && y2 < ny) {
              fNew[(y2 * nx + x2) * 9 + q] = f[base + LBM_OPP[q]];
            }
          }
          uxArr[idx] = 0;
          uyArr[idx] = 0;
          rhoArr[idx] = 1.0;
          continue;
        }
        let rVal = 0;
        let vx = 0;
        let vy = 0;
        for (let q = 0; q < 9; q += 1) {
          const fq = f[base + q];
          rVal += fq;
          vx += fq * LBM_EX[q];
          vy += fq * LBM_EY[q];
        }
        if (rVal > 1e-6) {
          vx /= rVal;
          vy /= rVal;
        } else {
          rVal = 1.0;
          vx = 0;
          vy = 0;
        }
        // Subtle asymmetric wake kick during early startup to initiate clean alternating shedding
        if (kickActive && x >= cx + r + 2 && x <= cx + r + 14 && Math.abs(y - cy) <= r + 4) {
          const wX = Math.exp(-Math.abs(x - (cx + r + 7)) / 4.5);
          const wY = Math.exp(-((y - cy) * (y - cy)) / (2 * (r + 1) * (r + 1)));
          vy += 0.0022 * kickPhase * wX * wY;
        }
        // Gentle velocity clamp for bulletproof slider stability
        const spd = Math.hypot(vx, vy);
        if (spd > 0.22) {
          vx *= 0.22 / spd;
          vy *= 0.22 / spd;
        }
        uxArr[idx] = vx;
        uyArr[idx] = vy;
        rhoArr[idx] = rVal;
        const uSq = vx * vx + vy * vy;

        // Gentle sponge relaxation near right outflow to curb upstream pressure ringing
        const localInvTau = x >= nx - 12 ? invTau * (1 - 0.12 * ((x - (nx - 12)) / 12)) : invTau;
        for (let q = 0; q < 9; q += 1) {
          const feq = lbmEq(LBM_W[q], rVal, vx, vy, LBM_EX[q], LBM_EY[q], uSq);
          let fOut = f[base + q] + localInvTau * (feq - f[base + q]);
          if (x >= nx - 10) {
            const sp = 0.04 * ((x - (nx - 10)) / 10);
            const fAmb = lbmEq(LBM_W[q], 1.0, inletU, 0.0, LBM_EX[q], LBM_EY[q], inletUSq);
            fOut = (1 - sp) * fOut + sp * fAmb;
          }
          const x2 = x + LBM_EX[q];
          const y2 = (y + LBM_EY[q] + ny) % ny; // Periodic top/bottom free channel
          if (x2 >= 0 && x2 < nx) {
            fNew[(y2 * nx + x2) * 9 + q] = fOut;
          }
        }
      }
    }

    // 2. Left inflow (smoothly ramped equilibrium at u0) & right zero-gradient outflow
    for (let y = 0; y < ny; y += 1) {
      const inBase = (y * nx) * 9;
      const outBase = (y * nx + (nx - 1)) * 9;
      const outPrev = (y * nx + (nx - 2)) * 9;
      for (let q = 0; q < 9; q += 1) {
        fNew[inBase + q] = lbmEq(LBM_W[q], 1.0, inletU, 0.0, LBM_EX[q], LBM_EY[q], inletUSq);
        fNew[outBase + q] = fNew[outPrev + q];
      }
    }

    // Swap buffers (both local references and state fields so each substep advances in time)
    const tmp = f;
    f = fNew;
    fNew = tmp;
    kv.f = f;
    kv.fNew = fNew;
    kv.stepCount += 1;

    // Sample probe transverse velocity for live Strouhal estimate
    if (kv.stepCount % 2 === 0) {
      const curUy = uyArr[probeIdx];
      kv.probeHistory.push(curUy);
      if (kv.probeHistory.length > 180) kv.probeHistory.shift();
      if (kv.stepCount > 320 && prevProbeUy <= 0 && curUy > 0 && Math.abs(curUy - prevProbeUy) > 1e-4) {
        if (kv.lastCrossStep > 0) {
          const periodSteps = kv.stepCount - kv.lastCrossStep;
          if (periodSteps > 260 && periodSteps < 1600) {
            const freq = 1.0 / periodSteps;
            const st = (freq * D) / u0;
            kv.measuredFreq = kv.measuredFreq === 0 ? freq : 0.72 * kv.measuredFreq + 0.28 * freq;
            kv.measuredSt = kv.measuredSt === 0 ? st : 0.72 * kv.measuredSt + 0.28 * st;
          }
        }
        kv.lastCrossStep = kv.stepCount;
      }
      prevProbeUy = curUy;
    }
  }

  // Compute curl vorticity ω = ∂uy/∂x - ∂ux/∂y
  const vort = kv.vort;
  for (let y = 1; y < ny - 1; y += 1) {
    for (let x = 1; x < nx - 1; x += 1) {
      const idx = y * nx + x;
      if (solid[idx]) {
        vort[idx] = 0;
        continue;
      }
      const dvdx = 0.5 * (uyArr[idx + 1] - uyArr[idx - 1]);
      const dudy = 0.5 * (uxArr[idx + nx] - uxArr[idx - nx]);
      vort[idx] = dvdx - dudy;
    }
  }
}

function renderKarmanVortex(c, theme) {
  const kv = state.navier_stokes_karman_vortex;
  if (!kv.f) resetKarmanVortex(true);
  const { nx, ny, cx, cy, r, u0, reynolds } = kv;
  const isDark = theme.isDark;
  const D = 2 * r;
  const stEmp = lbmStrouhalRoshko(reynolds);
  const stDisplay = kv.measuredSt > 0.05 && reynolds >= 47 ? kv.measuredSt : stEmp;
  const freqDisplay = (stDisplay * u0) / D;
  const regime = reynolds < 47 ? 'Steady Laminar Wake' : (reynolds < 190 ? 'Kármán Vortex Street' : 'Transitional 3D Wake');

  drawStudioChrome(
    c,
    theme,
    MODEL_META.navier_stokes_karman_vortex.tag,
    `Re = ${Math.round(reynolds)}  ·  St = ${stDisplay.toFixed(3)}  ·  f = ${(freqDisplay * 1000).toFixed(2)}×10⁻³  ·  ${regime}`,
    `2D D2Q9 BGK LBM (128×56, D=${D}, U₀=${u0.toFixed(3)}) · ν = U₀D/Re = ${((u0 * D) / reynolds).toFixed(5)} · τ = ${Math.max(0.512, 3 * ((u0 * D) / reynolds) + 0.5).toFixed(3)} · St = fD/U₀`
  );

  // LEFT MAIN CARD: Vorticity Heatmap
  drawCardPanel(
    c,
    theme,
    48,
    102,
    1180,
    904,
    '2D Vorticity Field ω = ∂u_y/∂x − ∂u_x/∂y (Cyan ↔ Amber)',
    `Step ${kv.stepCount} · Re_c ≈ 47`,
    theme.cyan
  );

  if (!kv.fieldCanvas) {
    kv.fieldCanvas = document.createElement('canvas');
    kv.fieldCanvas.width = nx;
    kv.fieldCanvas.height = ny;
    kv.fieldCtx = kv.fieldCanvas.getContext('2d');
    kv.fieldImg = kv.fieldCtx.createImageData(nx, ny);
  }
  const img = kv.fieldImg.data;
  const vortScale = 0.022;
  for (let y = 0; y < ny; y += 1) {
    for (let x = 0; x < nx; x += 1) {
      const idx = y * nx + x;
      const p = idx * 4;
      if (kv.solid[idx]) {
        img[p] = isDark ? 30 : 51;
        img[p + 1] = isDark ? 41 : 65;
        img[p + 2] = isDark ? 59 : 85;
        img[p + 3] = 255;
        continue;
      }
      const wNorm = Math.max(-1, Math.min(1, kv.vort[idx] / vortScale));
      const mag = Math.pow(Math.abs(wNorm), 0.72);
      if (isDark) {
        if (wNorm >= 0) {
          // Neutral deep slate (#070d1f) -> vivid amber (#f59e0b) -> hot gold (#fde68a)
          img[p] = Math.round(7 + (245 - 7) * mag);
          img[p + 1] = Math.round(13 + (158 - 13) * mag);
          img[p + 2] = Math.round(31 + (11 - 31) * mag);
        } else {
          // Neutral deep slate -> vivid cyan (#38bdf8)
          img[p] = Math.round(7 + (56 - 7) * mag);
          img[p + 1] = Math.round(13 + (189 - 13) * mag);
          img[p + 2] = Math.round(31 + (248 - 31) * mag);
        }
      } else {
        if (wNorm >= 0) {
          // Paper ivory (#f8f6ef) -> amber (#b45309)
          img[p] = Math.round(248 + (180 - 248) * mag);
          img[p + 1] = Math.round(246 + (83 - 246) * mag);
          img[p + 2] = Math.round(239 + (9 - 239) * mag);
        } else {
          // Paper ivory -> deep cyan/navy (#0f4c81)
          img[p] = Math.round(248 + (15 - 248) * mag);
          img[p + 1] = Math.round(246 + (76 - 246) * mag);
          img[p + 2] = Math.round(239 + (129 - 239) * mag);
        }
      }
      img[p + 3] = 255;
    }
  }
  kv.fieldCtx.putImageData(kv.fieldImg, 0, 0);

  const stage = { x: 84, y: 186, w: 1108, h: 485 };
  c.save();
  drawRoundRectPath(c, stage.x, stage.y, stage.w, stage.h, 12);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.clip();
  c.imageSmoothingEnabled = true;
  c.drawImage(kv.fieldCanvas, stage.x, stage.y, stage.w, stage.h);

  // Cylinder vector overlay
  const cylX = stage.x + (cx / nx) * stage.w;
  const cylY = stage.y + (cy / ny) * stage.h;
  const cylR = (r / nx) * stage.w;
  c.beginPath();
  c.arc(cylX, cylY, cylR, 0, Math.PI * 2);
  c.fillStyle = isDark ? '#1e293b' : '#334155';
  c.fill();
  c.lineWidth = 2.6;
  c.strokeStyle = isDark ? '#94a3b8' : '#0f172a';
  c.stroke();

  // Probe crosshair marker
  const prX = stage.x + (Math.min(nx - 6, cx + 26) / nx) * stage.w;
  const prY = stage.y + (cy / ny) * stage.h;
  c.strokeStyle = theme.emerald;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(prX, prY, 9, 0, Math.PI * 2);
  c.stroke();
  c.font = '700 12px "JetBrains Mono", monospace';
  c.fillStyle = theme.emerald;
  c.textAlign = 'center';
  c.fillText('probe', prX, prY - 16);

  // Inflow indicator arrows
  for (let k = 1; k <= 3; k += 1) {
    const yy = stage.y + (k / 4) * stage.h;
    drawCanvasArrow(c, stage.x + 14, yy, stage.x + 56, yy, isDark ? 'rgba(248,250,252,0.55)' : 'rgba(15,23,42,0.45)', 2, 8);
  }
  c.restore();

  // Diverging colorbar legend below heatmap
  const cbX = 84;
  const cbY = 702;
  const cbW = 1108;
  const cbH = 22;
  const cbGrad = c.createLinearGradient(cbX, 0, cbX + cbW, 0);
  cbGrad.addColorStop(0, isDark ? '#38bdf8' : '#0f4c81');
  cbGrad.addColorStop(0.5, isDark ? '#070d1f' : '#f8f6ef');
  cbGrad.addColorStop(1, isDark ? '#f59e0b' : '#b45309');
  drawRoundRectPath(c, cbX, cbY, cbW, cbH, 6);
  c.fillStyle = cbGrad;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.2;
  c.stroke();
  c.font = '600 12px "JetBrains Mono", monospace';
  c.fillStyle = theme.cyanSoft;
  c.textAlign = 'left';
  c.fillText('ω < 0 (Clockwise vortex · cyan)', cbX, cbY + 42);
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.fillText('ω = 0 (Irrotational)', cbX + cbW / 2, cbY + 42);
  c.fillStyle = theme.amberSoft;
  c.textAlign = 'right';
  c.fillText('ω > 0 (CCW vortex · amber)', cbX + cbW, cbY + 42);

  // Live telemetry strip inside left card bottom
  const kvBoxes = [
    ['Reynolds Re', `${Math.round(reynolds)}`, theme.cyanSoft],
    ['Strouhal St', `${stDisplay.toFixed(3)} (emp ${stEmp.toFixed(3)})`, theme.amberSoft],
    ['Shedding Freq f', `${(freqDisplay * 1000).toFixed(2)}×10⁻³ /step`, theme.emerald],
    ['Regime', reynolds < 47 ? 'Laminar' : 'Vortex Street', theme.rose]
  ];
  kvBoxes.forEach(([lbl, val, col], idx) => {
    const bx = 84 + idx * 282;
    const by = 800;
    drawRoundRectPath(c, bx, by, 266, 152, 10);
    c.fillStyle = theme.cardWell;
    c.fill();
    c.strokeStyle = theme.border;
    c.lineWidth = 1.4;
    c.stroke();
    c.font = '600 13px Inter, sans-serif';
    c.fillStyle = theme.muted;
    c.textAlign = 'left';
    c.fillText(lbl, bx + 18, by + 44);
    c.font = '700 22px "JetBrains Mono", monospace';
    c.fillStyle = col;
    c.fillText(val, bx + 18, by + 98);
  });

  // RIGHT TOP CARD: Wake Transverse Velocity Probe u_y(t)
  drawCardPanel(
    c,
    theme,
    1256,
    102,
    616,
    438,
    'Wake Probe u_y(t) Oscillation',
    `x = cx + 26`,
    theme.emerald
  );
  const wRect = { x: 1296, y: 186, w: 536, h: 298 };
  drawRoundRectPath(c, wRect.x, wRect.y, wRect.w, wRect.h, 8);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.4;
  c.stroke();

  const wMidY = wRect.y + wRect.h / 2;
  c.beginPath();
  c.moveTo(wRect.x, wMidY);
  c.lineTo(wRect.x + wRect.w, wMidY);
  c.strokeStyle = theme.axis;
  c.lineWidth = 1.2;
  c.setLineDash([5, 5]);
  c.stroke();
  c.setLineDash([]);

  const hist = kv.probeHistory;
  if (hist.length > 1) {
    let maxAbs = 0.015;
    for (let i = 0; i < hist.length; i += 1) maxAbs = Math.max(maxAbs, Math.abs(hist[i]));
    c.beginPath();
    for (let i = 0; i < hist.length; i += 1) {
      const xx = wRect.x + (i / (hist.length - 1)) * wRect.w;
      const yy = wMidY - (hist[i] / (maxAbs * 1.2)) * (wRect.h * 0.44);
      if (i === 0) c.moveTo(xx, yy);
      else c.lineTo(xx, yy);
    }
    c.strokeStyle = theme.emerald;
    c.lineWidth = 2.8;
    c.stroke();
  }
  c.font = '600 12px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  c.fillText('Alternating vortex shedding signal u_y(t) in cylinder wake', wRect.x + wRect.w / 2, wRect.y + wRect.h + 26);

  // RIGHT BOTTOM CARD: Empirical Strouhal-Reynolds Curve St(Re)
  drawCardPanel(
    c,
    theme,
    1256,
    568,
    616,
    438,
    'Strouhal–Reynolds Law St(Re)',
    'Williamson (1988)',
    theme.amber
  );
  const sRect = { x: 1316, y: 650, w: 516, h: 274 };
  drawRoundRectPath(c, sRect.x, sRect.y, sRect.w, sRect.h, 8);
  c.fillStyle = theme.cardWell;
  c.fill();
  c.strokeStyle = theme.border;
  c.lineWidth = 1.4;
  c.stroke();

  const toRX = (reVal) => sRect.x + ((reVal - 20) / 280) * sRect.w;
  const toSY = (stVal) => sRect.y + sRect.h - (stVal / 0.25) * (sRect.h - 20) - 10;

  // Hopf bifurcation Re_c = 47 vertical line
  const xCrit = toRX(47);
  c.beginPath();
  c.moveTo(xCrit, sRect.y);
  c.lineTo(xCrit, sRect.y + sRect.h);
  c.strokeStyle = theme.rose;
  c.lineWidth = 1.8;
  c.setLineDash([6, 4]);
  c.stroke();
  c.setLineDash([]);
  c.font = '600 11px "JetBrains Mono", monospace';
  c.fillStyle = theme.rose;
  c.textAlign = 'left';
  c.fillText('Re_c ≈ 47', xCrit + 6, sRect.y + 18);

  // Curve
  c.beginPath();
  let started = false;
  for (let rr = 47; rr <= 300; rr += 2) {
    const xx = toRX(rr);
    const yy = toSY(lbmStrouhalRoshko(rr));
    if (!started) {
      c.moveTo(xx, yy);
      started = true;
    } else {
      c.lineTo(xx, yy);
    }
  }
  c.strokeStyle = theme.cyan;
  c.lineWidth = 3;
  c.stroke();

  // Live marker
  const mx = toRX(reynolds);
  const my = toSY(stDisplay);
  c.beginPath();
  c.arc(mx, my, 8.5, 0, Math.PI * 2);
  c.fillStyle = theme.amber;
  c.fill();
  c.lineWidth = 2.4;
  c.strokeStyle = theme.text;
  c.stroke();

  c.font = '600 11px "JetBrains Mono", monospace';
  c.fillStyle = theme.muted;
  c.textAlign = 'center';
  for (const rTick of [50, 100, 150, 200, 250, 300]) {
    c.fillText(`${rTick}`, toRX(rTick), sRect.y + sRect.h + 19);
  }
  c.textAlign = 'right';
  for (const sTick of [0.05, 0.10, 0.15, 0.20]) {
    c.fillText(sTick.toFixed(2), sRect.x - 8, toSY(sTick) + 4);
  }
  c.textAlign = 'center';
  c.fillText('Reynolds Number Re', sRect.x + sRect.w / 2, sRect.y + sRect.h + 44);
}

// ---------------------------------------------------------------------------
// Controls & Telemetry Synchronization
// ---------------------------------------------------------------------------
const PLAIN_MODEL_GUIDE = {
  dct: {
    heading: 'Drag the slider to see how many cosine waves rebuild an 8×8 block',
    step: 'Start here: move "Retained DCT Waves K" down to 1, then slowly back up to 64.',
    notes: [
      'Left grid: the 64 cosine-wave patterns JPEG combines. Smooth waves sit top-left; fine checkerboard details sit bottom-right.',
      'Top right: the reference block next to a reconstruction built from only the first K waves.',
      'Bottom right: how much signal energy each wave adds. Most of the visible shape appears in the first 10 to 15 waves.'
    ]
  }
};

function renderControlsAndTelemetry() {
  const meta = MODEL_META[state.activeModel];
  document.getElementById('model-title').textContent = meta.title;
  document.getElementById('model-desc').textContent = meta.desc;
  document.getElementById('btn-sim-action').textContent = meta.actionLabel;
  document.getElementById('btn-sim-play').textContent = state.playing ? 'Pause' : 'Play';

  const headingEl = document.getElementById('lab-heading');
  const stepEl = document.getElementById('lab-step-hint');
  const notesEl = document.getElementById('lab-reading-notes');
  const guide = PLAIN_MODEL_GUIDE[state.activeModel];
  if (headingEl) {
    headingEl.textContent = guide ? guide.heading : meta.title;
  }
  if (stepEl) {
    stepEl.textContent = guide ? guide.step : meta.desc;
  }
  if (notesEl) {
    notesEl.innerHTML = '';
    if (guide && Array.isArray(guide.notes)) {
      for (const line of guide.notes) {
        const li = document.createElement('li');
        li.textContent = line;
        notesEl.appendChild(li);
      }
      notesEl.parentElement.classList.remove('hidden');
    } else {
      notesEl.parentElement.classList.add('hidden');
    }
  }

  const offerCta = document.getElementById('sandbox-offer-cta');
  const offer = OFFER_CATALOG[meta.offerKey] || OFFER_CATALOG.pack01;
  if (offerCta && offer) {
    offerCta.href = offer.url;
    offerCta.dataset.offer = meta.offerKey;
    offerCta.textContent = offer.cta;
  }

  const primarySlot = document.getElementById('primary-control-slot');
  const container = document.getElementById('controls-sliders');
  if (primarySlot) primarySlot.innerHTML = '';
  container.innerHTML = '';
  let placedPrimary = false;

  const addRange = (id, label, min, max, step, val, fmt, onChange) => {
    const isPrimary = Boolean(primarySlot && !placedPrimary);
    if (isPrimary) placedPrimary = true;

    const item = document.createElement('div');
    item.className = isPrimary ? 'primary-slider' : 'slider-item';
    const head = document.createElement('div');
    head.className = 'slider-head';
    const lbl = document.createElement('label');
    lbl.setAttribute('for', id);
    lbl.textContent = label;
    const valSpan = document.createElement('span');
    valSpan.className = 'slider-val';
    valSpan.id = `${id}-val`;
    valSpan.textContent = fmt(val);
    head.append(lbl, valSpan);

    const input = document.createElement('input');
    input.type = 'range';
    input.id = id;
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(val);
    input.addEventListener('input', () => {
      const num = Number(input.value);
      valSpan.textContent = fmt(num);
      onChange(num);
      updateTelemetryOnly();
    });

    item.append(head, input);
    if (isPrimary) primarySlot.appendChild(item);
    else container.appendChild(item);
  };

  if (state.activeModel === 'photonic') {
    addRange('ctrl-n2', 'Index Ratio n₂ / n₁', 0.5, 3.0, 0.05, state.photonic.n2Ratio, (v) => v.toFixed(2), (v) => {
      state.photonic.n2Ratio = v;
    });
    addRange('ctrl-k0', 'Conserved Wavevector k₀', 1.5, 8.0, 0.1, state.photonic.k0, (v) => v.toFixed(1), (v) => {
      state.photonic.k0 = v;
    });
  } else if (state.activeModel === 'joukowsky') {
    addRange('ctrl-alpha', 'Angle of Attack α', -10, 22, 0.5, state.joukowsky.alphaDeg, (v) => `${v.toFixed(1)}°`, (v) => {
      state.joukowsky.alphaDeg = v;
    });
    addRange('ctrl-gamma', 'Circulation Γ', -6.0, 8.0, 0.05, state.joukowsky.gamma, (v) => v.toFixed(2), (v) => {
      state.joukowsky.gamma = v;
    });
    addRange('ctrl-particles', 'Particle Streamlines', 40, 240, 10, state.joukowsky.particleCount, (v) => `${Math.round(v)}`, (v) => {
      state.joukowsky.particleCount = Math.round(v);
      initJoukParticles(state.joukowsky.particleCount);
    });
  } else if (state.activeModel === 'calculus') {
    addRange('ctrl-x0', 'Extrema Shift x₀', -1.5, 2.0, 0.05, state.calculus.x0, (v) => v.toFixed(2), (v) => {
      state.calculus.x0 = v;
    });
    addRange('ctrl-ecc', 'Conic Eccentricity e', 0.25, 1.4, 0.01, state.calculus.ecc, (v) => v.toFixed(2), (v) => {
      state.calculus.ecc = v;
    });
    addRange('ctrl-tan', 'Tangent & Chord Sweep', 0.15, 2.8, 0.02, state.calculus.tangentT, (v) => v.toFixed(2), (v) => {
      state.calculus.tangentT = v;
      state.calculus.sweeping = false;
    });
  } else if (state.activeModel === 'dct') {
    addRange('ctrl-k-waves', 'Retained DCT Waves K', 1, 64, 1, state.dct.kWaves, (v) => `${Math.round(v)} / 64`, (v) => {
      state.dct.kWaves = Math.round(v);
      state.dct.autoSweep = false;
    });

    const item = document.createElement('div');
    item.className = 'slider-item';
    const head = document.createElement('div');
    head.className = 'slider-head';
    const lbl = document.createElement('label');
    lbl.setAttribute('for', 'ctrl-dct-pattern');
    lbl.textContent = 'Target Signal Pattern';
    head.appendChild(lbl);
    const sel = document.createElement('select');
    sel.id = 'ctrl-dct-pattern';
    sel.className = 'slider-select';
    for (const [val, text] of [['interferogram', 'Optical Interferogram'], ['airfoil', 'Airfoil Silhouette'], ['quantum', 'Quantum Crest']]) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = text;
      if (state.dct.pattern === val) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => {
      state.dct.pattern = sel.value;
      updateTelemetryOnly();
    });
    item.append(head, sel);
    container.appendChild(item);
  } else if (state.activeModel === 'bloch') {
    addRange('ctrl-omega', 'Rabi Precession Ω', 0.5, 6.0, 0.1, state.bloch.omega, (v) => v.toFixed(1), (v) => {
      state.bloch.omega = v;
    });
    addRange('ctrl-gamma1', 'Relaxation γ₁ (1/T₁)', 0.0, 1.2, 0.02, state.bloch.gamma1, (v) => v.toFixed(2), (v) => {
      state.bloch.gamma1 = v;
    });
    addRange('ctrl-gammaphi', 'Pure Dephasing γ_φ', 0.0, 1.8, 0.02, state.bloch.gammaPhi, (v) => v.toFixed(2), (v) => {
      state.bloch.gammaPhi = v;
    });
  } else if (state.activeModel === 'ssh') {
    addRange('ctrl-ssh-v', 'Intracell Hopping v', 0.2, 2.0, 0.05, state.ssh.v, (v) => v.toFixed(2), (v) => {
      state.ssh.v = v;
    });
    addRange('ctrl-ssh-w', 'Intercell Hopping w', 0.2, 2.0, 0.05, state.ssh.w, (v) => v.toFixed(2), (v) => {
      state.ssh.w = v;
    });
    addRange('ctrl-ssh-mz', 'Sublattice Mass m_z', 0.0, 0.5, 0.02, state.ssh.mz, (v) => v.toFixed(2), (v) => {
      state.ssh.mz = v;
    });
  } else if (state.activeModel === 'hofstadter') {
    addRange('ctrl-hof-q', 'Denominator q (Subbands)', 3, 14, 1, state.hofstadter.q, (v) => String(Math.round(v)), (v) => {
      const nextQ = Math.round(v);
      state.hofstadter.q = nextQ;
      const pSlider = document.getElementById('ctrl-hof-p');
      const pVal = document.getElementById('ctrl-hof-p-val');
      if (state.hofstadter.p >= nextQ) state.hofstadter.p = nextQ - 1;
      if (state.hofstadter.p < 1) state.hofstadter.p = 1;
      if (pSlider) {
        pSlider.max = String(Math.max(1, nextQ - 1));
        pSlider.value = String(state.hofstadter.p);
      }
      if (pVal) pVal.textContent = String(state.hofstadter.p);
    });
    addRange('ctrl-hof-p', 'Flux Numerator p (1..q−1)', 1, Math.max(1, state.hofstadter.q - 1), 1, Math.min(state.hofstadter.p, state.hofstadter.q - 1), (v) => String(Math.round(v)), (v) => {
      state.hofstadter.p = Math.max(1, Math.min(state.hofstadter.q - 1, Math.round(v)));
    });
    addRange('ctrl-hof-t2', 'Anisotropy t₂ / t₁', 0.5, 1.8, 0.05, state.hofstadter.t2Ratio, (v) => v.toFixed(2), (v) => {
      state.hofstadter.t2Ratio = v;
    });
  } else if (state.activeModel === 'ecc') {
    addRange('ctrl-ecc-a', 'Curve Parameter a', -3.0, 2.0, 0.1, state.ecc.a, (v) => v.toFixed(1), (v) => {
      state.ecc.a = v;
    });
    addRange('ctrl-ecc-b', 'Curve Parameter b', 0.5, 3.5, 0.1, state.ecc.b, (v) => v.toFixed(1), (v) => {
      state.ecc.b = v;
    });
    addRange('ctrl-ecc-xp', 'Generator Coord x_P', -1.5, 1.8, 0.05, state.ecc.xP, (v) => v.toFixed(2), (v) => {
      state.ecc.xP = v;
    });
    addRange('ctrl-ecc-k', 'Scalar Multiplier k', 1, 6, 1, state.ecc.k, (v) => `${Math.round(v)}P`, (v) => {
      state.ecc.k = Math.round(v);
    });
  } else if (state.activeModel === 'mohr') {
    addRange('ctrl-mohr-sx', 'Normal Stress σ_x (MPa)', -120, 120, 1, state.mohr.sigmaX, (v) => `${v.toFixed(0)}`, (v) => {
      state.mohr.sigmaX = v;
    });
    addRange('ctrl-mohr-sy', 'Normal Stress σ_y (MPa)', -120, 120, 1, state.mohr.sigmaY, (v) => `${v.toFixed(0)}`, (v) => {
      state.mohr.sigmaY = v;
    });
    addRange('ctrl-mohr-txy', 'Shear Stress τ_xy (MPa)', -100, 100, 1, state.mohr.tauXY, (v) => `${v.toFixed(0)}`, (v) => {
      state.mohr.tauXY = v;
    });
    addRange('ctrl-mohr-theta', 'Element Rotation θ', -90, 90, 1, state.mohr.thetaDeg, (v) => `${v.toFixed(0)}°`, (v) => {
      state.mohr.thetaDeg = v;
    });
    addRange('ctrl-mohr-load', 'Column Load Ratio P/P_cr', 0.1, 1.4, 0.02, state.mohr.loadRatio, (v) => v.toFixed(2), (v) => {
      state.mohr.loadRatio = v;
    });
    addRange('ctrl-mohr-slam', 'Slenderness Ratio KL/r', 40, 200, 5, state.mohr.slenderness, (v) => `${Math.round(v)}`, (v) => {
      state.mohr.slenderness = v;
    });
  } else if (state.activeModel === 'saddle') {
    addRange('ctrl-sad-lr', 'Learning Rate η', 0.01, 0.30, 0.01, state.saddle.lr, (v) => v.toFixed(2), (v) => {
      state.saddle.lr = v;
      state.saddle.trajKey = '';
      state.saddle.animStep = 0;
    });
    addRange('ctrl-sad-beta', 'Momentum β (Heavy-Ball)', 0.0, 0.95, 0.02, state.saddle.beta, (v) => v.toFixed(2), (v) => {
      state.saddle.beta = v;
      state.saddle.trajKey = '';
      state.saddle.animStep = 0;
    });
    addRange('ctrl-sad-y0', 'Initial Saddle Offset y₀', 0.005, 0.25, 0.005, state.saddle.y0, (v) => v.toFixed(3), (v) => {
      state.saddle.y0 = v;
      state.saddle.trajKey = '';
      state.saddle.animStep = 0;
    });
    addRange('ctrl-sad-x0', 'Initial Lateral x₀', 0.40, 2.20, 0.05, state.saddle.x0, (v) => v.toFixed(2), (v) => {
      state.saddle.x0 = v;
      state.saddle.trajKey = '';
      state.saddle.animStep = 0;
    });
  } else if (state.activeModel === 'double_pendulum') {
    addRange('ctrl-dp-m2', 'Mass Ratio m₂ / m₁', 0.3, 3.0, 0.1, state.double_pendulum.m2Ratio, (v) => v.toFixed(1), (v) => {
      state.double_pendulum.m2Ratio = v;
      resetDoublePendulumRun();
    });
    addRange('ctrl-dp-l2', 'Length Ratio L₂ / L₁', 0.4, 1.8, 0.05, state.double_pendulum.l2Ratio, (v) => v.toFixed(2), (v) => {
      state.double_pendulum.l2Ratio = v;
      resetDoublePendulumRun();
    });
    addRange('ctrl-dp-g', 'Gravity g (m/s²)', 2.0, 20.0, 0.2, state.double_pendulum.g, (v) => v.toFixed(1), (v) => {
      state.double_pendulum.g = v;
      resetDoublePendulumRun();
    });
  } else if (state.activeModel === 'fourier_epicycles') {
    addRange('ctrl-fe-n', 'Epicycle Harmonics N', 1, 32, 1, state.fourier_epicycles.nHarmonics, (v) => `${Math.round(v)} / 32`, (v) => {
      state.fourier_epicycles.nHarmonics = Math.round(v);
      state.fourier_epicycles.trace = [];
      state.fourier_epicycles.phase = 0.0;
    });
    addRange('ctrl-fe-speed', 'Drawing Speed ω', 0.2, 2.5, 0.1, state.fourier_epicycles.speed, (v) => `${v.toFixed(1)}×`, (v) => {
      state.fourier_epicycles.speed = v;
    });

    const item = document.createElement('div');
    item.className = 'slider-item';
    const head = document.createElement('div');
    head.className = 'slider-head';
    const lbl = document.createElement('label');
    lbl.setAttribute('for', 'ctrl-fe-shape');
    lbl.textContent = 'Target Closed Shape';
    head.appendChild(lbl);
    const sel = document.createElement('select');
    sel.id = 'ctrl-fe-shape';
    sel.className = 'slider-select';
    for (const [val, text] of [['trefoil', 'Trefoil'], ['cardioid', 'Cardioid'], ['star', 'Star Polygon'], ['square', 'Square Pulse']]) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = text;
      if (state.fourier_epicycles.shape === val) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => {
      state.fourier_epicycles.shape = sel.value;
      state.fourier_epicycles.cacheKey = '';
      state.fourier_epicycles.trace = [];
      state.fourier_epicycles.phase = 0.0;
      updateTelemetryOnly();
    });
    item.append(head, sel);
    container.appendChild(item);
  } else if (state.activeModel === 'lorenz_attractor') {
    addRange('ctrl-lor-sigma', 'Prandtl Number σ', 2.0, 20.0, 0.2, state.lorenz_attractor.sigma, (v) => v.toFixed(1), (v) => {
      state.lorenz_attractor.sigma = v;
      resetLorenzRun();
    });
    addRange('ctrl-lor-rho', 'Rayleigh Number ρ', 10.0, 45.0, 0.5, state.lorenz_attractor.rho, (v) => v.toFixed(1), (v) => {
      state.lorenz_attractor.rho = v;
      resetLorenzRun();
    });
    addRange('ctrl-lor-beta', 'Geometry Factor β', 0.5, 6.0, 0.001, state.lorenz_attractor.beta, (v) => v.toFixed(3), (v) => {
      state.lorenz_attractor.beta = v;
      resetLorenzRun();
    });
    addRange('ctrl-lor-yaw', '3D Yaw Rotation φ', -180, 180, 1, state.lorenz_attractor.yawDeg, (v) => `${Math.round(v)}°`, (v) => {
      state.lorenz_attractor.yawDeg = v;
    });
    addRange('ctrl-lor-dx0', 'Initial Sep Δx₀', -6.0, -1.0, 0.5, state.lorenz_attractor.logDx0, (v) => Math.pow(10, v).toExponential(0), (v) => {
      state.lorenz_attractor.logDx0 = v;
      resetLorenzRun();
    });
  } else if (state.activeModel === 'wave_interference') {
    addRange('ctrl-wi-lambda', 'Wavelength λ (nm)', 400, 700, 5, state.wave_interference.lambdaNm, (v) => `${Math.round(v)} nm`, (v) => {
      state.wave_interference.lambdaNm = Math.round(v);
    });
    addRange('ctrl-wi-d', 'Slit Separation d (μm)', 20, 200, 5, state.wave_interference.dUm, (v) => `${Math.round(v)} μm`, (v) => {
      state.wave_interference.dUm = Math.round(v);
    });
    addRange('ctrl-wi-l', 'Screen Distance L (cm)', 25, 250, 5, state.wave_interference.LCm, (v) => `${Math.round(v)} cm`, (v) => {
      state.wave_interference.LCm = Math.round(v);
    });
    addRange('ctrl-wi-v', 'Which-Path Visibility V', 0.0, 1.0, 0.02, state.wave_interference.visibility, (v) => v.toFixed(2), (v) => {
      state.wave_interference.visibility = v;
    });
  } else if (state.activeModel === 'black_hole_lensing') {
    addRange('ctrl-bh-rs', 'Schwarzschild Radius r_s', 0.6, 2.0, 0.05, state.black_hole_lensing.rs, (v) => v.toFixed(2), (v) => {
      state.black_hole_lensing.rs = v;
      state.black_hole_lensing.cacheKey = '';
    });
    addRange('ctrl-bh-ys', 'Source Offset y_s', -2.0, 2.0, 0.05, state.black_hole_lensing.ys, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`, (v) => {
      state.black_hole_lensing.ys = v;
      state.black_hole_lensing.cacheKey = '';
    });
    addRange('ctrl-bh-glow', 'Photon-Ring Glow', 0.2, 1.0, 0.02, state.black_hole_lensing.glow, (v) => v.toFixed(2), (v) => {
      state.black_hole_lensing.glow = v;
    });
    addRange('ctrl-bh-tilt', 'Accretion Tilt θ', 0, 60, 1, state.black_hole_lensing.tiltDeg, (v) => `${Math.round(v)}°`, (v) => {
      state.black_hole_lensing.tiltDeg = Math.round(v);
    });
  } else if (state.activeModel === 'coupled_oscillators') {
    addRange('ctrl-co-k', 'Spring Constant k (N/m)', 1.0, 12.0, 0.2, state.coupled_oscillators.k, (v) => v.toFixed(1), (v) => {
      state.coupled_oscillators.k = v;
    });
    addRange('ctrl-co-kc', 'Coupling Stiffness k_c', 0.1, 6.0, 0.1, state.coupled_oscillators.kc, (v) => v.toFixed(1), (v) => {
      state.coupled_oscillators.kc = v;
    });
    addRange('ctrl-co-gamma', 'Damping γ (s⁻¹)', 0.00, 0.20, 0.01, state.coupled_oscillators.gamma, (v) => v.toFixed(2), (v) => {
      state.coupled_oscillators.gamma = v;
    });
    addRange('ctrl-co-alpha', 'Initial Mode Mix α (−1..+1)', -1.0, 1.0, 0.05, state.coupled_oscillators.alpha, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`, (v) => {
      state.coupled_oscillators.alpha = v;
      resetCoupledOscillators();
    });
  } else if (state.activeModel === 'maxwell_em_wave') {
    addRange('ctrl-em-n2', 'Refractive Index n₂', 1.0, 3.5, 0.05, state.maxwell_em_wave.n2, (v) => v.toFixed(2), (v) => {
      state.maxwell_em_wave.n2 = v;
    });
    addRange('ctrl-em-lambda', 'Wavelength λ₀ (cells)', 18, 72, 1, state.maxwell_em_wave.lambdaCells, (v) => `${Math.round(v)}`, (v) => {
      state.maxwell_em_wave.lambdaCells = Math.round(v);
    });
    addRange('ctrl-em-width', 'Slab Width d (cells)', 10, 120, 2, state.maxwell_em_wave.slabWidth, (v) => `${Math.round(v)}`, (v) => {
      state.maxwell_em_wave.slabWidth = Math.round(v);
    });
    const item = document.createElement('div');
    item.className = 'slider-item';
    const head = document.createElement('div');
    head.className = 'slider-head';
    const lbl = document.createElement('label');
    lbl.setAttribute('for', 'ctrl-em-source');
    lbl.textContent = 'Source Mode';
    head.appendChild(lbl);
    const sel = document.createElement('select');
    sel.id = 'ctrl-em-source';
    sel.className = 'slider-select';
    for (const [val, text] of [['cw', 'Continuous Wave (CW)'], ['pulse', 'Gaussian Wavepacket']]) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = text;
      if (state.maxwell_em_wave.sourceMode === val) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => {
      state.maxwell_em_wave.sourceMode = sel.value;
      resetMaxwellEm(true);
      updateTelemetryOnly();
    });
    item.append(head, sel);
    container.appendChild(item);
  } else if (state.activeModel === 'quantum_harmonic_oscillator') {
    const item = document.createElement('div');
    item.className = 'slider-item';
    const head = document.createElement('div');
    head.className = 'slider-head';
    const lbl = document.createElement('label');
    lbl.setAttribute('for', 'ctrl-qho-mode');
    lbl.textContent = 'Quantum State Mode';
    head.appendChild(lbl);
    const sel = document.createElement('select');
    sel.id = 'ctrl-qho-mode';
    sel.className = 'slider-select';
    for (const [val, text] of [['coherent', 'Coherent Wavepacket |α⟩'], ['eigenstate', 'Eigenstate |n⟩ (Hermite)']]) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = text;
      if (state.quantum_harmonic_oscillator.mode === val) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => {
      state.quantum_harmonic_oscillator.mode = sel.value;
      updateTelemetryOnly();
    });
    item.append(head, sel);
    container.appendChild(item);

    addRange('ctrl-qho-n', 'Eigenstate Mode n (0..6)', 0, 6, 1, state.quantum_harmonic_oscillator.n, (v) => `n = ${Math.round(v)}`, (v) => {
      state.quantum_harmonic_oscillator.n = Math.round(v);
      state.quantum_harmonic_oscillator.mode = 'eigenstate';
      const ms = document.getElementById('ctrl-qho-mode');
      if (ms) ms.value = 'eigenstate';
    });
    addRange('ctrl-qho-alpha', 'Coherent Amplitude |α|', 0.0, 2.5, 0.05, state.quantum_harmonic_oscillator.alphaAbs, (v) => v.toFixed(2), (v) => {
      state.quantum_harmonic_oscillator.alphaAbs = v;
      state.quantum_harmonic_oscillator.mode = 'coherent';
      const ms = document.getElementById('ctrl-qho-mode');
      if (ms) ms.value = 'coherent';
    });
    addRange('ctrl-qho-omega', 'Angular Frequency ω', 0.6, 2.4, 0.05, state.quantum_harmonic_oscillator.omega, (v) => v.toFixed(2), (v) => {
      state.quantum_harmonic_oscillator.omega = v;
    });
  } else if (state.activeModel === 'navier_stokes_vortex') {
    const item = document.createElement('div');
    item.className = 'slider-item';
    const head = document.createElement('div');
    head.className = 'slider-head';
    const lbl = document.createElement('label');
    lbl.setAttribute('for', 'ctrl-ns-preset');
    lbl.textContent = 'Vortex Pair Preset';
    head.appendChild(lbl);
    const sel = document.createElement('select');
    sel.id = 'ctrl-ns-preset';
    sel.className = 'slider-select';
    for (const [val, text] of [
      ['dipole', 'Dipole (Γ₂ = −Γ₁)'],
      ['corotating', 'Co-Rotating Merger (Γ₂ = +Γ₁)'],
      ['asymmetric', 'Asymmetric Pair (Γ₁=6, Γ₂=−3)']
    ]) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = text;
      if (state.navier_stokes_vortex.preset === val) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => {
      const ns = state.navier_stokes_vortex;
      ns.preset = sel.value;
      if (sel.value === 'dipole') {
        ns.gamma1 = 5.0; ns.gamma2 = -5.0; ns.nu = 0.035; ns.d0 = 2.0;
      } else if (sel.value === 'corotating') {
        ns.gamma1 = 5.0; ns.gamma2 = 5.0; ns.nu = 0.045; ns.d0 = 2.0;
      } else {
        ns.gamma1 = 6.0; ns.gamma2 = -3.0; ns.nu = 0.035; ns.d0 = 2.1;
      }
      resetNavierStokes(true);
      renderControlsAndTelemetry();
    });
    item.append(head, sel);
    container.appendChild(item);

    addRange('ctrl-ns-g1', 'Circulation Γ₁', -8.0, 8.0, 0.2, state.navier_stokes_vortex.gamma1, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}`, (v) => {
      state.navier_stokes_vortex.gamma1 = v;
      resetNavierStokes(true);
    });
    addRange('ctrl-ns-g2', 'Circulation Γ₂', -8.0, 8.0, 0.2, state.navier_stokes_vortex.gamma2, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}`, (v) => {
      state.navier_stokes_vortex.gamma2 = v;
      resetNavierStokes(true);
    });
    addRange('ctrl-ns-nu', 'Viscosity ν', 0.005, 0.15, 0.005, state.navier_stokes_vortex.nu, (v) => v.toFixed(3), (v) => {
      state.navier_stokes_vortex.nu = v;
      resetNavierStokes(true);
    });
    addRange('ctrl-ns-d0', 'Initial Separation d₀', 1.0, 4.0, 0.1, state.navier_stokes_vortex.d0, (v) => v.toFixed(1), (v) => {
      state.navier_stokes_vortex.d0 = v;
      resetNavierStokes(true);
    });
  } else if (state.activeModel === 'schrodinger_tunneling') {
    addRange('ctrl-st-v0', 'Barrier Height V₀', 2.0, 24.0, 0.5, state.schrodinger_tunneling.v0, (v) => v.toFixed(1), (v) => {
      state.schrodinger_tunneling.v0 = v;
      resetSchrodinger(true);
    });
    addRange('ctrl-st-a', 'Barrier Width a', 0.4, 3.2, 0.1, state.schrodinger_tunneling.width, (v) => v.toFixed(2), (v) => {
      state.schrodinger_tunneling.width = v;
      resetSchrodinger(true);
    });
    addRange('ctrl-st-k0', 'Incident Momentum k₀', 2.0, 7.5, 0.1, state.schrodinger_tunneling.k0, (v) => v.toFixed(2), (v) => {
      state.schrodinger_tunneling.k0 = v;
      resetSchrodinger(true);
    });
  } else if (state.activeModel === 'kepler_three_body') {
    const item = document.createElement('div');
    item.className = 'slider-item';
    const head = document.createElement('div');
    head.className = 'slider-head';
    const lbl = document.createElement('label');
    lbl.setAttribute('for', 'ctrl-tb-preset');
    lbl.textContent = 'Choreography Preset';
    head.appendChild(lbl);
    const sel = document.createElement('select');
    sel.id = 'ctrl-tb-preset';
    sel.className = 'slider-select';
    for (const [val, text] of [
      ['figure8', 'Figure-8 (Moore–C–M exact)'],
      ['trojan', 'Sun–Earth–Trojan (L4/L5)'],
      ['slingshot', 'Perturbed Binary Slingshot']
    ]) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = text;
      if (state.kepler_three_body.preset === val) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => {
      state.kepler_three_body.preset = sel.value;
      resetThreeBody(true);
      renderControlsAndTelemetry();
    });
    item.append(head, sel);
    container.appendChild(item);

    addRange('ctrl-tb-dm', 'Mass Perturbation δm', -0.25, 0.25, 0.005, state.kepler_three_body.deltaM, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(3)}`, (v) => {
      state.kepler_three_body.deltaM = v;
      resetThreeBody(true);
    });
    addRange('ctrl-tb-speed', 'Speed Scale', 0.25, 3.0, 0.05, state.kepler_three_body.speedScale, (v) => `${v.toFixed(2)}×`, (v) => {
      state.kepler_three_body.speedScale = v;
    });
    addRange('ctrl-tb-trail', 'Trail Length', 60, 420, 20, state.kepler_three_body.trailLen, (v) => `${Math.round(v)} pts`, (v) => {
      state.kepler_three_body.trailLen = Math.round(v);
      for (let i = 0; i < 3; i += 1) {
        while (state.kepler_three_body.trails[i].length > state.kepler_three_body.trailLen) {
          state.kepler_three_body.trails[i].shift();
        }
      }
    });
  } else if (state.activeModel === 'ising_2d_phase_transition') {
    const item = document.createElement('div');
    item.className = 'slider-item';
    const head = document.createElement('div');
    head.className = 'slider-head';
    const lbl = document.createElement('label');
    lbl.setAttribute('for', 'ctrl-is-preset');
    lbl.textContent = 'Phase Regime Preset';
    head.appendChild(lbl);
    const sel = document.createElement('select');
    sel.id = 'ctrl-is-preset';
    sel.className = 'slider-select';
    for (const [val, text] of [
      ['critical', 'Critical Point (T = 0.96 T_c)'],
      ['ordered', 'Ordered Ferromagnet (0.72 T_c)'],
      ['paramagnet', 'Disordered Paramagnet (1.45 T_c)'],
      ['field', 'Field-Biased (+h = 0.35)']
    ]) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = text;
      if (state.ising_2d_phase_transition.phasePreset === val) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => {
      const is = state.ising_2d_phase_transition;
      is.phasePreset = sel.value;
      if (sel.value === 'critical') {
        is.tempRatio = 0.96; is.extField = 0.0;
      } else if (sel.value === 'ordered') {
        is.tempRatio = 0.72; is.extField = 0.0;
      } else if (sel.value === 'paramagnet') {
        is.tempRatio = 1.45; is.extField = 0.0;
      } else {
        is.tempRatio = 1.04; is.extField = 0.35;
      }
      resetIsing(true);
      renderControlsAndTelemetry();
    });
    item.append(head, sel);
    container.appendChild(item);

    addRange('ctrl-is-temp', 'Temperature T / T_c', 0.40, 2.00, 0.02, state.ising_2d_phase_transition.tempRatio, (v) => `${v.toFixed(2)} (${(v * ISING_TC).toFixed(2)})`, (v) => {
      state.ising_2d_phase_transition.tempRatio = v;
      isingBuildBoltzmannTable(state.ising_2d_phase_transition);
    });
    addRange('ctrl-is-field', 'External Field h', -1.00, 1.00, 0.05, state.ising_2d_phase_transition.extField, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`, (v) => {
      state.ising_2d_phase_transition.extField = v;
      isingBuildBoltzmannTable(state.ising_2d_phase_transition);
    });
    addRange('ctrl-is-speed', 'Sweep Speed', 1, 12, 1, state.ising_2d_phase_transition.sweepsPerFrame, (v) => `${Math.round(v)} sw/fr`, (v) => {
      state.ising_2d_phase_transition.sweepsPerFrame = Math.round(v);
    });
  } else if (state.activeModel === 'foucault_pendulum_coriolis') {
    addRange('ctrl-fp-lat', 'Latitude φ', -90, 90, 0.5, state.foucault_pendulum_coriolis.latDeg, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}°`, (v) => {
      state.foucault_pendulum_coriolis.latDeg = v;
      resetFoucault(true);
    });
    addRange('ctrl-fp-speed', 'Speed Scale', 0.25, 3.0, 0.05, state.foucault_pendulum_coriolis.speedScale, (v) => `${v.toFixed(2)}×`, (v) => {
      state.foucault_pendulum_coriolis.speedScale = v;
    });
    addRange('ctrl-fp-trail', 'Rosette Trail Length', 200, 1800, 50, state.foucault_pendulum_coriolis.trailLen, (v) => `${Math.round(v)} pts`, (v) => {
      state.foucault_pendulum_coriolis.trailLen = Math.round(v);
      while (state.foucault_pendulum_coriolis.trail.length > state.foucault_pendulum_coriolis.trailLen) {
        state.foucault_pendulum_coriolis.trail.shift();
      }
    });
  } else if (state.activeModel === 'navier_stokes_karman_vortex') {
    addRange('ctrl-kv-re', 'Reynolds Number Re', 20, 300, 2, state.navier_stokes_karman_vortex.reynolds, (v) => `Re = ${Math.round(v)}`, (v) => {
      state.navier_stokes_karman_vortex.reynolds = v;
    });
    addRange('ctrl-kv-steps', 'LBM Steps / Frame', 2, 14, 1, state.navier_stokes_karman_vortex.stepsPerFrame, (v) => `${Math.round(v)} steps`, (v) => {
      state.navier_stokes_karman_vortex.stepsPerFrame = Math.round(v);
    });
  }

  updateTelemetryOnly();
}

function updateTelemetryOnly() {
  const list = document.getElementById('telemetry-list');
  let items = [];

  if (state.activeModel === 'photonic') {
    const q = computePhotonicQuantities();
    items = [
      ['Transmission Tₜ', `${q.Tt >= 0 ? '+' : ''}${q.Tt.toFixed(3)}`],
      ['Time-Echo Rₜ', `${q.Rt >= 0 ? '+' : ''}${q.Rt.toFixed(3)}`],
      ['Frequency Split ω₂/ω₁', `${q.freqRatio.toFixed(3)}`],
      ['D & B Continuity Residual', `${q.residual.toFixed(4)}`]
    ];
  } else if (state.activeModel === 'joukowsky') {
    const q = computeJoukowskyQuantities();
    items = [
      ['Lift Coefficient C_L', q.cl.toFixed(3)],
      ['Kutta Target Γ_K', q.gammaKutta.toFixed(2)],
      ['TE Residual |W\'|/U', q.kuttaResidual.toFixed(3)],
      ['Active Streamlines', String(state.joukowsky.particleCount)]
    ];
  } else if (state.activeModel === 'calculus') {
    const q = computeCalculusQuantities();
    items = [
      ['Midpoint (x₁+x₂)/2', `${((q.x1 + q.x2) * 0.5).toFixed(3)} (> ${q.x0.toFixed(2)})`],
      ['Tangent Slope f\'(xₜ)', q.slopeTan.toFixed(3)],
      ['Conic Regime', q.conicKind],
      ['Harmonic 2/(ep)', q.harmonicExpected.toFixed(4)]
    ];
  } else if (state.activeModel === 'dct') {
    const q = computeDctQuantities();
    items = [
      ['Active Basis (u, v)', `(${q.activeU}, ${q.activeV})`],
      ['Spectral Energy', `${q.energyPct.toFixed(2)}%`],
      ['Signal PSNR', q.k === 64 ? '∞ dB' : `${q.psnr.toFixed(1)} dB`],
      ['Compression Ratio', `${q.compressionRatio.toFixed(1)} : 1`]
    ];
  } else if (state.activeModel === 'bloch') {
    const q = computeBlochStateAt(state.bloch.simTime, state.bloch.omega, state.bloch.gamma1, state.bloch.gammaPhi);
    items = [
      ['Purity Tr(ρ²)', q.purity.toFixed(4)],
      ['Coherence 2|ρ₀₁|', (q.coherence * 2.0).toFixed(4)],
      ['Excited Pop P₁', q.pExcited.toFixed(4)],
      ['Effective T₂*', Number.isFinite(q.t2Eff) ? q.t2Eff.toFixed(2) : '∞']
    ];
  } else if (state.activeModel === 'ssh') {
    const q = computeSshData();
    items = [
      ['Winding Invariant ν', `${q.winding} (${q.winding === 1 ? 'Topological' : 'Trivial'})`],
      ['Bulk Gap 2√((v−w)²+m²)', q.bulkGap.toFixed(3)],
      ['Lowest |E_edge|', Math.abs(q.edgeA.e).toFixed(5)],
      ['End-Site Weight', `${((q.density[0] + q.density[15]) * 100).toFixed(1)}%`]
    ];
  } else if (state.activeModel === 'hofstadter') {
    const sl = getHofstadterSliceData();
    items = [
      ['Reduced Flux α = p/q', `${sl.p} / ${sl.q} (${sl.alpha.toFixed(3)})`],
      ['Magnetic Subbands', `${sl.q} bands`],
      ['Largest Hall Gap ΔE', sl.maxGap.width.toFixed(3)],
      ['TKNN Chern Integer C', `${sl.maxGap.chern >= 0 ? '+' : ''}${sl.maxGap.chern} (r=${sl.maxGap.r})`]
    ];
  } else if (state.activeModel === 'ecc') {
    const q = computeEccQuantities();
    const kPtStr = q.kP ? `(${q.kP.x.toFixed(2)}, ${q.kP.y.toFixed(2)})` : '𝒪 (∞)';
    items = [
      ['Discriminant Δ', `${q.disc.toFixed(1)} (${q.singular ? 'Singular!' : 'Valid'})`],
      ['Generator P', `(${q.P.x.toFixed(2)}, ${q.P.y.toFixed(2)})`],
      [`Public Key Q = ${q.k}P`, kPtStr],
      ['Double-and-Add Cost', `${Math.max(1, q.k.toString(2).length)} steps (${q.k.toString(2)}₂)`]
    ];
  } else if (state.activeModel === 'mohr') {
    const q = computeMohrQuantities();
    items = [
      ['Principals σ₁ / σ₂', `${q.sigma1.toFixed(1)} / ${q.sigma2.toFixed(1)} MPa`],
      ['Max Shear τ_max', `${q.tauMax.toFixed(1)} MPa`],
      ['Principal Angle 2θ_p', `${q.twoThetaPDeg.toFixed(1)}° (θ_p=${q.thetaPDeg.toFixed(1)}°)`],
      ['Euler P_cr Status', `${q.pCrKN.toFixed(1)} kN · ${q.status}`]
    ];
  } else if (state.activeModel === 'saddle') {
    const data = computeSaddleTrajectories();
    const sIdx = Math.min(data.sgd.pts.length - 1, Math.floor(state.saddle.animStep));
    const mIdx = Math.min(data.mom.pts.length - 1, Math.floor(state.saddle.animStep));
    const curS = data.sgd.pts[sIdx];
    const curM = data.mom.pts[mIdx];
    const escS = data.sgd.escapeStep !== null ? `t=${data.sgd.escapeStep}` : (data.sgd.diverged ? 'Diverged' : 'Stalled');
    const escM = data.mom.escapeStep !== null ? `t=${data.mom.escapeStep}` : (data.mom.diverged ? 'Diverged' : 'Stalled');
    items = [
      ['SGD Loss f(x,y)', `${curS.f.toFixed(3)} (${escS})`],
      ['Heavy-Ball Loss', `${curM.f.toFixed(3)} (${escM})`],
      ['SGD Grad ‖∇f‖', curS.gNorm.toFixed(4)],
      ['Heavy-Ball ‖∇f‖', curM.gNorm.toFixed(4)]
    ];
  } else if (state.activeModel === 'double_pendulum') {
    const m = computeDoublePendulumMetrics();
    items = [
      ['Divergence |Δθ(t)|', `${m.dTheta.toFixed(4)} rad`],
      ['Lyapunov Exponent λ', m.lambda !== null ? `${m.lambda.toFixed(2)} s⁻¹` : 'Estimating…'],
      ['Energy Drift |ΔE/E₀|', m.relE.toExponential(2)],
      ['Elapsed Time t', `${state.double_pendulum.simTime.toFixed(2)} s · ${m.regime}`]
    ];
  } else if (state.activeModel === 'fourier_epicycles') {
    const q = computeFourierQuantities();
    items = [
      ['Active Harmonics N', `${q.n} / 32 modes`],
      ['RMS Error ε_RMS', q.rms.toFixed(4)],
      ['Spectral Energy Kept', `${q.energyPct.toFixed(2)}%`],
      ['Dominant Mode k*', `k = ${q.domK >= 0 ? `+${q.domK}` : q.domK} (|c|=${q.domMag.toFixed(3)})`]
    ];
  } else if (state.activeModel === 'lorenz_attractor') {
    const lor = state.lorenz_attractor;
    const m = computeLorenzMetrics();
    const drStr = m.dr < 0.01 ? m.dr.toExponential(2) : m.dr.toFixed(3);
    items = [
      ['Twin A (x, y, z)', `(${lor.a.x.toFixed(1)}, ${lor.a.y.toFixed(1)}, ${lor.a.z.toFixed(1)})`],
      ['Separation ‖Δr(t)‖', `${drStr} (log₁₀=${m.logDr.toFixed(2)})`],
      ['Lyapunov Exponent λ', m.lambda !== null ? `${m.lambda.toFixed(2)} s⁻¹` : 'Estimating…'],
      ['Elapsed Time t', `${lor.simTime.toFixed(2)} s · ${m.regime}`]
    ];
  } else if (state.activeModel === 'wave_interference') {
    const m = computeWaveInterferenceMetrics();
    items = [
      ['Fringe Spacing Δy', `${m.dyMm.toFixed(3)} mm`],
      ['Diffraction Min y₁', `${m.yDiffMm.toFixed(2)} mm`],
      ['Visibility V', `${m.V.toFixed(2)} · ${m.regime}`],
      ['Optics (λ, d, L)', `${m.lambdaNm} nm · ${m.dUm} μm · ${m.LCm} cm`]
    ];
  } else if (state.activeModel === 'black_hole_lensing') {
    const c = getBlackHoleCache();
    const exactDeg = (c.exactDeflRad * 180) / Math.PI;
    const weakDeg = (c.weakDeflRad * 180) / Math.PI;
    items = [
      ['Photon Sphere r_ph', `${c.rPh.toFixed(3)} (= 1.5 r_s)`],
      ['Critical Impact b_c', `${c.bCrit.toFixed(3)} (= 3√3 r_s/2)`],
      ['RK4 Deflection Δφ', `${exactDeg.toFixed(2)}° (b=${c.bProbeAbs.toFixed(2)})`],
      ['Weak-Field 2r_s/b', `${weakDeg.toFixed(2)}° (${c.weakDeflRad.toFixed(3)} rad)`]
    ];
  } else if (state.activeModel === 'coupled_oscillators') {
    const m = computeCoupledMetrics();
    items = [
      ['In-Phase ω₊ = √(k/m)', `${m.wp.toFixed(3)} rad/s`],
      ['Anti-Phase ω₋', `${m.wm.toFixed(3)} rad/s`],
      ['Beat Freq ω_b = |ω₋−ω₊|', `${m.wb.toFixed(3)} rad/s`],
      ['Energy Transfer E₂ %', `${m.transferPct.toFixed(1)}% · ${m.modeLabel}`]
    ];
  } else if (state.activeModel === 'maxwell_em_wave') {
    const m = computeMaxwellMetrics();
    items = [
      ['Fresnel Slab R / T', `${(m.Rslab * 100).toFixed(2)}% / ${(m.Tslab * 100).toFixed(2)}%`],
      ['Energy Check R + T', `${m.rtSumSlab.toFixed(4)} (1-face: ${m.rtSumSingle.toFixed(4)})`],
      ['Brewster Angle θ_B', `${m.thetaBrewsterDeg.toFixed(2)}° (R_p = 0)`],
      ['Critical Angle θ_c', m.thetaCritDeg !== null ? `${m.thetaCritDeg.toFixed(2)}° (TIR)` : 'None (n₂ = n₁)']
    ];
  } else if (state.activeModel === 'quantum_harmonic_oscillator') {
    const m = computeQhoMetrics();
    items = [
      ['Position ⟨x⟩(t)', `${m.xAvg >= 0 ? '+' : ''}${m.xAvg.toFixed(3)} (num: ${m.xNum >= 0 ? '+' : ''}${m.xNum.toFixed(3)})`],
      ['Mean Energy ⟨E⟩', `${m.energyAvg.toFixed(3)} (${(m.energyAvg / m.w).toFixed(2)} ħω)`],
      ['Uncertainty Δx·Δp/ħ', `${m.uncertainty.toFixed(4)} ${m.uncertainty <= 0.505 ? '(min!)' : ''}`],
      ['Norm ∫|ψ|²dx', `${m.normCheck.toFixed(4)} · ${m.isCoh ? '|α⟩' : `|n=${state.quantum_harmonic_oscillator.n}⟩`}`]
    ];
  } else if (state.activeModel === 'navier_stokes_vortex') {
    const m = computeNavierStokesMetrics();
    items = [
      ['Total Circulation Γ_tot', `${m.gTot >= 0 ? '+' : ''}${m.gTot.toFixed(2)} (${m.regime})`],
      ['Exact Enstrophy Z(t)', `${m.enstrophy.toFixed(4)} (Re_Γ=${m.reGamma.toFixed(0)})`],
      ['Core Radius r_c(t)', `${m.rc.toFixed(3)} (r_c/d=${m.ratio.toFixed(2)})`],
      ['Pair Separation d(t)', `${m.sep.toFixed(3)} · t=${state.navier_stokes_vortex.simTime.toFixed(2)}s`]
    ];
  } else if (state.activeModel === 'schrodinger_tunneling') {
    const st = state.schrodinger_tunneling;
    const m = computeSchrodingerMetrics(st);
    items = [
      ['Transmission T (num)', `${(m.T * 100).toFixed(2)}% (wp: ${(st.tExactWp * 100).toFixed(2)}%)`],
      ['Reflection R (num)', `${(m.R * 100).toFixed(2)}% (B: ${(m.B * 100).toFixed(2)}%)`],
      ['Unitarity R + B + T', `${m.norm.toFixed(6)} (Δ=${m.normErr.toExponential(1)})`],
      ['WKB vs Exact (E₀)', `${(st.tWkbE0 * 100).toFixed(2)}% vs ${(st.tExactE0 * 100).toFixed(2)}%`]
    ];
  } else if (state.activeModel === 'kepler_three_body') {
    const tb = state.kepler_three_body;
    const m = computeThreeBodyMetrics(tb);
    items = [
      ['Energy Drift |ΔE/E₀|', `${m.relDE.toExponential(2)} (max ${tb.maxRelDE.toExponential(1)})`],
      ['Angular Mom. L_z', `${m.lz >= 0 ? '+' : ''}${m.lz.toFixed(5)} (|Δ|=${tb.maxDL.toExponential(1)})`],
      ['Kinetic / Potential', `K=${m.K.toFixed(3)} · U=${m.U.toFixed(3)}`],
      ['Total E & Regime', `${m.E.toFixed(4)} · ${m.regime}`]
    ];
  } else if (state.activeModel === 'ising_2d_phase_transition') {
    const is = state.ising_2d_phase_transition;
    const m = computeIsingMetrics(is);
    items = [
      ['Live |M| (Onsager)', `${m.mAbs.toFixed(3)} (exact: ${m.mExact.toFixed(3)})`],
      ['Temp T / T_c', `${is.tempRatio.toFixed(2)} (T=${m.T.toFixed(3)})`],
      ['Susceptibility χ', `${is.chiLive.toFixed(2)} (h=${is.extField >= 0 ? '+' : ''}${is.extField.toFixed(2)})`],
      ['Energy E/N & Sweeps', `${is.ePerSpin.toFixed(3)} · ${is.sweeps} sw`]
    ];
  } else if (state.activeModel === 'foucault_pendulum_coriolis') {
    const fp = state.foucault_pendulum_coriolis;
    const m = computeFoucaultMetrics(fp);
    const tStr = Number.isFinite(m.periodHours) ? `${m.periodHours.toFixed(2)} h` : '∞ (Equator)';
    items = [
      ['Precession Period T', tStr],
      ['Latitude φ & Drift', `${fp.latDeg >= 0 ? '+' : ''}${fp.latDeg.toFixed(1)}° · ${m.degPerHour >= 0 ? '+' : ''}${m.degPerHour.toFixed(2)}°/h`],
      ['ω_z = Ω sin φ', `${(m.omegaZReal * 1e5).toFixed(3)}×10⁻⁵ rad/s`],
      ['Hemisphere / |a_c|', `${m.hemisphere.split(' · ')[0]} · ${m.coriolisMag.toFixed(4)}`]
    ];
  } else if (state.activeModel === 'navier_stokes_karman_vortex') {
    const kv = state.navier_stokes_karman_vortex;
    const D = 2 * kv.r;
    const stEmp = lbmStrouhalRoshko(kv.reynolds);
    const stShow = kv.measuredSt > 0.05 && kv.reynolds >= 47 ? kv.measuredSt : stEmp;
    const freqShow = (stShow * kv.u0) / D;
    items = [
      ['Reynolds Number Re', `${Math.round(kv.reynolds)} (Re_c ≈ 47)`],
      ['Strouhal Number St', `${stShow.toFixed(3)} (emp: ${stEmp.toFixed(3)})`],
      ['Shedding Freq f', `${(freqShow * 1000).toFixed(2)}×10⁻³ /step`],
      ['Wake Regime & Step', `${kv.reynolds < 47 ? 'Laminar' : 'Vortex Street'} · ${kv.stepCount}`]
    ];
  }

  list.innerHTML = '';
  for (const [label, val] of items) {
    const box = document.createElement('div');
    box.className = 'telemetry-box';
    const l = document.createElement('div');
    l.className = 'telemetry-lbl';
    l.textContent = label;
    const v = document.createElement('div');
    v.className = 'telemetry-val';
    v.textContent = val;
    box.append(l, v);
    list.appendChild(box);
  }
}

// ---------------------------------------------------------------------------
// Animation Loop
// ---------------------------------------------------------------------------
function tick(ts) {
  if (!state.lastTs) state.lastTs = ts;
  const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
  state.lastTs = ts;

  if (state.playing && state.activeTab === 'sandbox') {
    state.elapsed += dt;
    if (state.activeModel === 'photonic') {
      state.photonic.simTime += dt * 1.15;
      if (state.photonic.simTime > state.photonic.tMax) {
        state.photonic.simTime = 0.6;
      }
    } else if (state.activeModel === 'joukowsky') {
      stepJoukParticles(dt * 1.45);
    } else if (state.activeModel === 'calculus' && state.calculus.sweeping) {
      state.calculus.tangentT += dt * 0.75;
      if (state.calculus.tangentT > 2.8) state.calculus.tangentT = 0.15;
      const tanSlider = document.getElementById('ctrl-tan');
      const tanVal = document.getElementById('ctrl-tan-val');
      if (tanSlider) tanSlider.value = String(state.calculus.tangentT);
      if (tanVal) tanVal.textContent = state.calculus.tangentT.toFixed(2);
      updateTelemetryOnly();
    } else if (state.activeModel === 'dct' && state.dct.autoSweep) {
      state.dct.sweepAccum += dt;
      if (state.dct.sweepAccum >= 0.13) {
        state.dct.sweepAccum = 0;
        if (state.dct.kWaves >= 64) {
          state.dct.autoSweep = false;
        } else {
          state.dct.kWaves += 1;
          const kSlider = document.getElementById('ctrl-k-waves');
          const kVal = document.getElementById('ctrl-k-waves-val');
          if (kSlider) kSlider.value = String(state.dct.kWaves);
          if (kVal) kVal.textContent = `${state.dct.kWaves} / 64`;
          updateTelemetryOnly();
        }
      }
    } else if (state.activeModel === 'bloch') {
      state.bloch.simTime += dt * 0.85;
      if (state.bloch.simTime > state.bloch.tMax) state.bloch.simTime = 0.0;
      updateTelemetryOnly();
    } else if (state.activeModel === 'ssh') {
      state.ssh.kCursor = (state.ssh.kCursor + dt * 1.05) % (Math.PI * 2);
    } else if (state.activeModel === 'hofstadter') {
      state.hofstadter.kyPhase = (state.hofstadter.kyPhase + dt * 0.95) % (Math.PI * 2);
    } else if (state.activeModel === 'ecc') {
      state.ecc.animTime += dt;
    } else if (state.activeModel === 'mohr') {
      state.mohr.phase += dt;
    } else if (state.activeModel === 'saddle') {
      state.saddle.animStep += dt * 22.0;
      if (state.saddle.animStep > state.saddle.maxSteps + 24) {
        state.saddle.animStep = 0;
      }
      updateTelemetryOnly();
    } else if (state.activeModel === 'double_pendulum') {
      stepDoublePendulum(dt);
      updateTelemetryOnly();
    } else if (state.activeModel === 'fourier_epicycles') {
      const fe = state.fourier_epicycles;
      const cache = getFourierCache();
      fe.phase += dt * fe.speed;
      if (fe.phase >= Math.PI * 2) {
        fe.phase -= Math.PI * 2;
        fe.trace = [];
      }
      const ev = evalFourierChain(cache, fe.nHarmonics, fe.phase);
      fe.trace.push([ev.x, ev.y]);
      if (fe.trace.length > 520) fe.trace.shift();
    } else if (state.activeModel === 'lorenz_attractor') {
      stepLorenzAttractor(dt);
      updateTelemetryOnly();
    } else if (state.activeModel === 'wave_interference') {
      state.wave_interference.phase = (state.wave_interference.phase + dt * 5.2) % (Math.PI * 2);
    } else if (state.activeModel === 'black_hole_lensing') {
      state.black_hole_lensing.phase += dt * 1.15;
    } else if (state.activeModel === 'coupled_oscillators') {
      stepCoupledOscillators(dt);
      updateTelemetryOnly();
    } else if (state.activeModel === 'maxwell_em_wave') {
      stepMaxwellEm(4);
      if (state.maxwell_em_wave.sourceMode === 'pulse' && state.maxwell_em_wave.stepCount > 1120) {
        resetMaxwellEm(false);
      }
      updateTelemetryOnly();
    } else if (state.activeModel === 'quantum_harmonic_oscillator') {
      state.quantum_harmonic_oscillator.simTime += dt;
      updateTelemetryOnly();
    } else if (state.activeModel === 'navier_stokes_vortex') {
      stepNavierStokes(dt * 1.1);
      updateTelemetryOnly();
    } else if (state.activeModel === 'schrodinger_tunneling') {
      stepSchrodinger(2);
      updateTelemetryOnly();
    } else if (state.activeModel === 'kepler_three_body') {
      stepThreeBody(dt * 1.15);
      updateTelemetryOnly();
    } else if (state.activeModel === 'ising_2d_phase_transition') {
      isingSweep(state.ising_2d_phase_transition.sweepsPerFrame, true);
      updateTelemetryOnly();
    } else if (state.activeModel === 'foucault_pendulum_coriolis') {
      stepFoucault(dt);
      updateTelemetryOnly();
    } else if (state.activeModel === 'navier_stokes_karman_vortex') {
      stepKarmanVortex(state.navier_stokes_karman_vortex.stepsPerFrame);
      updateTelemetryOnly();
    }
  }

  const theme = THEMES[state.themeKey];
  if (state.activeModel === 'photonic') renderPhotonic(ctx, theme);
  else if (state.activeModel === 'joukowsky') renderJoukowsky(ctx, theme);
  else if (state.activeModel === 'calculus') renderCalculus(ctx, theme);
  else if (state.activeModel === 'dct') renderDct(ctx, theme);
  else if (state.activeModel === 'bloch') renderBloch(ctx, theme);
  else if (state.activeModel === 'ssh') renderSsh(ctx, theme);
  else if (state.activeModel === 'hofstadter') renderHofstadter(ctx, theme);
  else if (state.activeModel === 'ecc') renderEcc(ctx, theme);
  else if (state.activeModel === 'mohr') renderMohr(ctx, theme);
  else if (state.activeModel === 'saddle') renderSaddle(ctx, theme);
  else if (state.activeModel === 'double_pendulum') renderDoublePendulum(ctx, theme);
  else if (state.activeModel === 'fourier_epicycles') renderFourierEpicycles(ctx, theme);
  else if (state.activeModel === 'lorenz_attractor') renderLorenzAttractor(ctx, theme);
  else if (state.activeModel === 'wave_interference') renderWaveInterference(ctx, theme);
  else if (state.activeModel === 'black_hole_lensing') renderBlackHoleLensing(ctx, theme);
  else if (state.activeModel === 'coupled_oscillators') renderCoupledOscillators(ctx, theme);
  else if (state.activeModel === 'maxwell_em_wave') renderMaxwellEmWave(ctx, theme);
  else if (state.activeModel === 'quantum_harmonic_oscillator') renderQuantumHarmonicOscillator(ctx, theme);
  else if (state.activeModel === 'navier_stokes_vortex') renderNavierStokesVortex(ctx, theme);
  else if (state.activeModel === 'schrodinger_tunneling') renderSchrodingerTunneling(ctx, theme);
  else if (state.activeModel === 'kepler_three_body') renderThreeBody(ctx, theme);
  else if (state.activeModel === 'ising_2d_phase_transition') renderIsing(ctx, theme);
  else if (state.activeModel === 'foucault_pendulum_coriolis') renderFoucault(ctx, theme);
  else if (state.activeModel === 'navier_stokes_karman_vortex') renderKarmanVortex(ctx, theme);

  window.requestAnimationFrame(tick);
}

// ---------------------------------------------------------------------------
// 8-Check Browser Fallback Audit Engine (mirrors lib/latex-audit.mjs)
// ---------------------------------------------------------------------------
function runLocalLatexAuditFallback({ latexText = '', title = 'Physics Manuscript' } = {}) {
  const cleanTitle = String(title || 'Physics Manuscript').trim().slice(0, 120) || 'Physics Manuscript';
  const raw = String(latexText || '').replace(/\r\n?/g, '\n');
  const stripped = raw
    .split('\n')
    .map((line) => {
      for (let i = 0; i < line.length; i += 1) {
        if (line[i] === '%') {
          let bs = 0;
          for (let j = i - 1; j >= 0 && line[j] === '\\'; j -= 1) bs += 1;
          if (bs % 2 === 0) return line.slice(0, i);
        }
      }
      return line;
    })
    .join('\n');

  if (!stripped.trim()) {
    return {
      title: cleanTitle,
      score: 10,
      equationCount: 0,
      symbolCount: 0,
      symbols: [],
      checks: [
        {
          id: 'MATH_DELIMITERS',
          severity: 'critical',
          title: 'Empty LaTeX Manuscript Input',
          detail: 'No LaTeX equations or prose provided to audit.',
          fix: 'Paste a LaTeX section or click "Load Topological Hamiltonian Sample".'
        }
      ],
      recommendedPack: {
        id: 'pack02',
        name: 'Pack 02 v3.0 — AI Physics Referee Cross-Audit & SymPy Suite ($24)',
        price: '$24',
        offerKey: 'pack02',
        reason: 'Paste equations to run all 8 consistency & SymPy checks.'
      }
    };
  }

  const displayEnvs = new Set(['equation', 'equation*', 'align', 'align*', 'alignat', 'alignat*', 'gather', 'gather*', 'multline', 'multline*', 'flalign', 'flalign*', 'eqnarray', 'eqnarray*', 'displaymath']);
  const numberedEnvs = new Set(['equation', 'align', 'alignat', 'gather', 'multline', 'flalign', 'eqnarray']);
  const envStack = [];
  const delimIssues = [];
  const displayBlocks = [];
  const inlineBlocks = [];
  let activeDelim = null;
  let activeEnv = null;
  let line = 1;
  let i = 0;

  while (i < stripped.length) {
    const ch = stripped[i];
    if (ch === '\n') { line += 1; i += 1; continue; }
    if (ch === '\\') {
      const next = stripped[i + 1];
      if (!next) { i += 1; continue; }
      if (next === '\\' || '$%{}&_#'.includes(next)) { i += 2; continue; }
      if (next === '(') {
        if (activeDelim || activeEnv) delimIssues.push(`Line ${line}: Nested \\(`);
        else activeDelim = { type: '\\(', line, start: i + 2 };
        i += 2; continue;
      }
      if (next === ')') {
        if (activeDelim && activeDelim.type === '\\(') {
          inlineBlocks.push({ line: activeDelim.line, content: stripped.slice(activeDelim.start, i) });
          activeDelim = null;
        } else delimIssues.push(`Line ${line}: Unmatched \\)`);
        i += 2; continue;
      }
      if (next === '[') {
        if (activeDelim || activeEnv) delimIssues.push(`Line ${line}: Nested \\[`);
        else activeDelim = { type: '\\[', line, start: i + 2 };
        i += 2; continue;
      }
      if (next === ']') {
        if (activeDelim && activeDelim.type === '\\[') {
          displayBlocks.push({ env: null, numbered: false, line: activeDelim.line, content: stripped.slice(activeDelim.start, i) });
          activeDelim = null;
        } else delimIssues.push(`Line ${line}: Unmatched \\]`);
        i += 2; continue;
      }
      const bm = stripped.slice(i).match(/^\\begin\{([a-zA-Z0-9*_-]+)\}/);
      if (bm) {
        const env = bm[1];
        envStack.push({ env, line });
        if (displayEnvs.has(env) && !activeEnv && !activeDelim) {
          activeEnv = { env, line, start: i + bm[0].length };
        }
        i += bm[0].length; continue;
      }
      const em = stripped.slice(i).match(/^\\end\{([a-zA-Z0-9*_-]+)\}/);
      if (em) {
        const env = em[1];
        if (!envStack.length) delimIssues.push(`Line ${line}: Unexpected \\end{${env}}`);
        else {
          const top = envStack.pop();
          if (top.env !== env) delimIssues.push(`Line ${line}: Mismatched \\begin{${top.env}} closed by \\end{${env}}`);
        }
        if (activeEnv && activeEnv.env === env) {
          displayBlocks.push({ env, numbered: numberedEnvs.has(env), line: activeEnv.line, content: stripped.slice(activeEnv.start, i) });
          activeEnv = null;
        }
        i += em[0].length; continue;
      }
      i += 1; continue;
    }
    if (ch === '$') {
      const dbl = stripped[i + 1] === '$';
      if (activeEnv) {
        delimIssues.push(`Line ${line}: Unexpected ${dbl ? '$$' : '$'} inside \\begin{${activeEnv.env}}`);
        i += dbl ? 2 : 1; continue;
      }
      if (dbl) {
        if (activeDelim && activeDelim.type === '$$') {
          displayBlocks.push({ env: null, numbered: false, line: activeDelim.line, content: stripped.slice(activeDelim.start, i) });
          activeDelim = null;
        } else if (activeDelim) delimIssues.push(`Line ${line}: $$ collides with ${activeDelim.type}`);
        else activeDelim = { type: '$$', line, start: i + 2 };
        i += 2; continue;
      } else {
        if (activeDelim && activeDelim.type === '$') {
          inlineBlocks.push({ line: activeDelim.line, content: stripped.slice(activeDelim.start, i) });
          activeDelim = null;
        } else if (activeDelim) delimIssues.push(`Line ${line}: $ collides with ${activeDelim.type}`);
        else activeDelim = { type: '$', line, start: i + 1 };
        i += 1; continue;
      }
    }
    i += 1;
  }
  if (activeDelim) delimIssues.push(`Line ${activeDelim.line}: Unclosed ${activeDelim.type}`);
  while (envStack.length) {
    const u = envStack.pop();
    delimIssues.push(`Line ${u.line}: Unclosed \\begin{${u.env}}`);
  }

  const allBlocks = [...displayBlocks, ...inlineBlocks];
  const allMath = allBlocks.map((b) => b.content).join('\n');

  // Check 1
  const checks = [];
  checks.push(delimIssues.length
    ? { id: 'MATH_DELIMITERS', severity: 'critical', title: `Unbalanced Math Delimiters or Environments (${delimIssues.length})`, detail: delimIssues.slice(0, 3).join(' | '), fix: 'Balance every $...$, \\(...\\), \\[...\\], and \\begin/\\end pair.' }
    : { id: 'MATH_DELIMITERS', severity: 'pass', title: 'Math Delimiters & Environments Balanced', detail: `Verified ${displayBlocks.length} display and ${inlineBlocks.length} inline math regions.`, fix: 'No action needed.' });

  // Check 2: symbols & subscript drift
  const greekSet = new Set(['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'varepsilon', 'theta', 'vartheta', 'lambda', 'mu', 'nu', 'pi', 'rho', 'sigma', 'tau', 'phi', 'varphi', 'psi', 'omega', 'Gamma', 'Delta', 'Theta', 'Lambda', 'Sigma', 'Phi', 'Psi', 'Omega']);
  const symCounts = new Map();
  const subCollision = [];
  const subMap = new Map();
  const subRegex = /(?:^|[^\\a-zA-Z])([A-Za-z]|\\(?:alpha|beta|gamma|delta|theta|lambda|mu|nu|sigma|phi|varphi|psi|omega))\s*_\s*(\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}|[A-Za-z0-9])/g;
  let sm;
  while ((sm = subRegex.exec(allMath)) !== null) {
    const base = sm[1];
    const inner = sm[2].startsWith('{') ? sm[2].slice(1, -1).trim() : sm[2];
    const norm = inner.replace(/^\\(?:mathrm|text)\{([^{}]+)\}$/, '$1').toLowerCase();
    const style = /^\\mathrm\{/.test(inner) ? 'mathrm' : (/^\\text/.test(inner) ? 'text' : (/^[a-zA-Z]{2,}$/.test(inner) ? 'italic' : 'char'));
    const k = `${base}::${norm}`;
    if (!subMap.has(k)) subMap.set(k, new Map());
    subMap.get(k).set(style, `${base}_${sm[2]}`);
  }
  for (const [k, m] of subMap.entries()) {
    if (m.size > 1) subCollision.push(`${k.split('::')[0]}: ${Array.from(m.values()).join(' vs ')}`);
  }
  const hasPhiMix = /\\phi\b/.test(allMath) && /\\varphi\b/.test(allMath);
  const symTokenRe = /\\([a-zA-Z]+)|(?<![\\a-zA-Z])([A-Za-z])(?![a-zA-Z])/g;
  const cleanedMath = allMath.replace(/\\(?:label|ref|eqref|text|mathrm|begin|end)\{[^{}]*\}/g, ' ');
  while ((sm = symTokenRe.exec(cleanedMath)) !== null) {
    const tok = sm[1] ? (greekSet.has(sm[1]) ? `\\${sm[1]}` : null) : sm[2];
    if (tok) symCounts.set(tok, (symCounts.get(tok) || 0) + 1);
  }
  const symbols = Array.from(symCounts.entries()).map(([symbol, count]) => ({ symbol, count })).sort((a, b) => b.count - a.count);

  checks.push(subCollision.length || hasPhiMix
    ? { id: 'SYMBOL_DRIFT', severity: 'critical', title: 'Symbol Variant or Subscript Style Drift Detected', detail: [...subCollision, hasPhiMix ? '\\phi vs \\varphi mixed' : ''].filter(Boolean).join(' | '), fix: 'Standardize subscripts to \\mathrm{...} and unify Greek glyphs.' }
    : { id: 'SYMBOL_DRIFT', severity: 'pass', title: 'Physics Symbols & Subscript Styles Consistent', detail: `Audited ${symbols.length} distinct symbol(s).`, fix: 'No action needed.' });

  // Check 3: Vector notation
  const vecSyms = new Set();
  const boldSyms = new Set();
  let vm;
  const vr = /\\vec\{([^{}]+)\}/g;
  while ((vm = vr.exec(allMath)) !== null) vecSyms.add(vm[1].trim());
  const br = /\\(?:mathbf|bm|boldsymbol)\{([^{}]+)\}/g;
  while ((vm = br.exec(allMath)) !== null) boldSyms.add(vm[1].trim());
  const overlapVec = Array.from(vecSyms).filter((x) => boldSyms.has(x));
  checks.push(overlapVec.length
    ? { id: 'VECTOR_NOTATION', severity: 'critical', title: `Vector Notation Drift on Symbol(s): ${overlapVec.join(', ')}`, detail: `Mixed \\vec{${overlapVec[0]}} and \\mathbf{${overlapVec[0]}}.`, fix: 'Use \\mathbf{...} consistently.' }
    : (vecSyms.size && boldSyms.size
      ? { id: 'VECTOR_NOTATION', severity: 'warning', title: 'Mixed \\vec and \\mathbf Vector Styles', detail: 'Both arrow and boldface vectors appear.', fix: 'Unify vector styling.' }
      : { id: 'VECTOR_NOTATION', severity: 'pass', title: 'Vector Notation Consistent', detail: 'No conflicting \\vec vs \\mathbf notation found.', fix: 'No action needed.' }));

  // Check 4: Differentials
  const uprightD = (allMath.match(/\\(?:mathrm|text|operatorname)\{d\}/g) || []).length;
  const italicDiff = /\b(?:d[xytzk]|\\frac\{d[^}]*\}\{d[^}]*\})/g.test(allMath.replace(/\\(?:mathrm|text)\{d[a-zA-Z]*\}/g, ' '));
  checks.push(italicDiff
    ? { id: 'DIFFERENTIAL_OPERATOR', severity: uprightD ? 'critical' : 'warning', title: 'Italic Differential Operator(s) Detected', detail: 'Found italic dx/dt inside integrals or derivatives.', fix: 'Replace with upright \\,\\mathrm{d}x and \\frac{\\mathrm{d}}{\\mathrm{d}t}.' }
    : { id: 'DIFFERENTIAL_OPERATOR', severity: 'pass', title: 'Differential Formatting Clean', detail: 'No unformatted italic dx/dt found.', fix: 'No action needed.' });

  // Check 5: \left/\right and [A, B]
  let lrImbalance = 0;
  let brImbalance = 0;
  for (const b of allBlocks) {
    const lefts = (b.content.match(/\\left\b/g) || []).length;
    const rights = (b.content.match(/\\right\b/g) || []).length;
    if (lefts !== rights) lrImbalance += 1;
    const cleanedBr = b.content.replace(/\\(?:left|right|middle)\s*(?:\\[a-zA-Z]+|[()[\]|.])/g, ' ');
    const opens = (cleanedBr.match(/[([\[]/g) || []).length;
    const closes = (cleanedBr.match(/[)\]]/g) || []).length;
    if (opens !== closes) brImbalance += 1;
  }
  checks.push(lrImbalance || brImbalance
    ? { id: 'BRACKET_COMMUTATOR', severity: 'critical', title: 'Unclosed \\left/\\right or Commutator Bracket Imbalance', detail: `Found ${lrImbalance} \\left/\\right and ${brImbalance} bracket mismatch(es).`, fix: 'Balance every \\left/\\right and close all [A, B] commutators.' }
    : { id: 'BRACKET_COMMUTATOR', severity: 'pass', title: 'All \\left/\\right & Commutator Brackets Balanced', detail: `Verified ${allBlocks.length} math block(s).`, fix: 'No action needed.' });

  // Check 6: Missing \label{eq:...}
  const allLabels = new Set((stripped.match(/\\label\{([^}]+)\}/g) || []).map((x) => x.slice(7, -1).trim()));
  const missingLbl = displayBlocks.filter((b) => b.numbered && !/\\label\{/.test(b.content)).length;
  const missingRef = (stripped.match(/\\(?:eq)?ref\{([^}]+)\}/g) || []).filter((x) => !allLabels.has(x.replace(/\\(?:eq)?ref\{|\}/g, '').trim())).length;
  checks.push(missingLbl || missingRef
    ? { id: 'EQUATION_LABELS', severity: 'critical', title: 'Missing Equation Label(s) or Broken Reference', detail: `${missingLbl} numbered environment(s) lack \\label{eq:...}, ${missingRef} unresolved \\ref/\\eqref.`, fix: 'Add \\label{eq:name} to numbered equation/align blocks.' }
    : { id: 'EQUATION_LABELS', severity: 'pass', title: 'Equation Labels & Cross-References Clean', detail: `Verified ${allLabels.size} label(s).`, fix: 'No action needed.' });

  // Check 7: Two-column overflow (>75 tokens)
  let maxTok = 0;
  let over75 = 0;
  for (const b of displayBlocks) {
    for (const row of b.content.split('\\\\')) {
      const toks = (row.replace(/\\label\{[^{}]*\}/g, '').match(/\\[a-zA-Z]+|[A-Za-z0-9]+|[=+\-*/<>|()[\],.;:^_]/g) || []).length;
      if (toks > maxTok) maxTok = toks;
      if (toks > 75) over75 += 1;
    }
  }
  checks.push(over75
    ? { id: 'COLUMN_OVERFLOW', severity: 'critical', title: `Two-Column (PRB/APS) Equation Overflow Risk (${over75})`, detail: `Max single-row width ${maxTok} tokens exceeds 75-token narrow column budget.`, fix: 'Break long expressions using \\begin{split} or \\begin{multline}.' }
    : { id: 'COLUMN_OVERFLOW', severity: 'pass', title: 'Two-Column (PRB/APS) Width Budget OK', detail: `Max single-row width: ${maxTok} tokens (<= 75).`, fix: 'No action needed.' });

  // Check 8: Units
  const unitIssues = [];
  if ((/e\^\{-E\/T\}|i\\partial_t/.test(allMath)) && !/\\hbar\s*=/.test(stripped)) unitIssues.push('Dropped \\hbar or k_B without natural-unit statement');
  if (/\b\d+\s*(?:meV|eV|THz|nm)\b/.test(allMath)) unitIssues.push('Bare italic physical unit inside math mode');
  checks.push(unitIssues.length
    ? { id: 'PHYSICAL_UNITS', severity: 'warning', title: 'Physical Constant / Dimensionless Sanity Hint', detail: unitIssues.join('; '), fix: 'Keep \\hbar and k_B explicit and wrap units in \\mathrm{...}.' }
    : { id: 'PHYSICAL_UNITS', severity: 'pass', title: 'Physical Constants & Dimensional Sanity Clean', detail: 'No unit or natural-constant mismatches found.', fix: 'No action needed.' });

  let score = 100;
  for (const cItem of checks) {
    if (cItem.severity === 'critical') score -= 16;
    else if (cItem.severity === 'warning') score -= 6;
  }
  score = Math.max(10, Math.min(100, score));
  const critCount = checks.filter((x) => x.severity === 'critical').length;
  const verdict = critCount === 0 && score >= 85 ? 'VERIFIED' : (critCount > 0 || score < 60 ? 'REFUTED' : 'UNDECIDED');

  return {
    title: cleanTitle,
    score,
    verdict,
    equationCount: displayBlocks.length,
    symbolCount: symbols.length,
    symbols,
    checks,
    recommendedPack: critCount > 0
      ? {
          id: 'pack02',
          name: 'Pack 02 v3.0 — AI Physics Referee Cross-Audit & SymPy Suite ($24)',
          price: '$24',
          offerKey: 'pack02',
          reason: `Caught ${critCount} critical issue(s). Run local SymPy Hamiltonian, Lindblad, Fresnel, QHO & WKB verification.`
        }
      : {
          id: 'bundle_all',
          name: 'All-Access Mega-Bundle v5.0 (Packs 01–06 · $45 w/ BUNDLE45)',
          price: '$45 w/ BUNDLE45',
          offerKey: 'bundle_all',
          reason: 'Equations look crisp! Pair symbolic checks with Packs 01–05 plus Pack 06 v6.0 (22 MCP templates / 66 tools).'
        }
  };
}

// ---------------------------------------------------------------------------
// Linter UI Logic
// ---------------------------------------------------------------------------
function resolveLatexVerdict(data) {
  const raw = typeof data?.verdict === 'string'
    ? data.verdict.trim().toUpperCase()
    : (typeof data?.verdict?.status === 'string' ? data.verdict.status.trim().toUpperCase() : '');
  if (raw === 'VERIFIED' || raw === 'REFUTED' || raw === 'UNDECIDED') return raw;
  const critCount = (data?.checks || []).filter((chk) => chk.severity === 'critical').length;
  const score = Number(data?.score ?? 0);
  if (critCount === 0 && score >= 85) return 'VERIFIED';
  if (critCount > 0 || score < 60) return 'REFUTED';
  return 'UNDECIDED';
}

function renderLatexAuditReport(data, modeLabel) {
  document.getElementById('latex-empty').classList.add('hidden');
  document.getElementById('latex-results').classList.remove('hidden');

  const engineBadge = document.getElementById('audit-engine-badge');
  engineBadge.textContent = modeLabel;
  engineBadge.className = `badge ${modeLabel.includes('Server') ? 'badge-pass' : 'badge-info'}`;

  document.getElementById('latex-score').textContent = `${data.score} / 100`;
  const verdictBadge = document.getElementById('latex-verdict-badge');
  if (verdictBadge) {
    const verdict = resolveLatexVerdict(data);
    verdictBadge.textContent = verdict;
    verdictBadge.className = `badge ${verdict === 'VERIFIED' ? 'badge-pass' : (verdict === 'REFUTED' ? 'badge-critical' : 'badge-warning')}`;
  }
  document.getElementById('latex-summary-meta').textContent =
    `${data.equationCount} display equation(s) · ${data.symbolCount} unique symbol(s)`;

  const strip = document.getElementById('latex-symbols-strip');
  strip.innerHTML = '';
  for (const s of (data.symbols || []).slice(0, 14)) {
    const chip = document.createElement('span');
    chip.className = 'tool-chip';
    chip.textContent = `${s.symbol} ×${s.count}`;
    strip.appendChild(chip);
  }

  const list = document.getElementById('latex-checks-list');
  list.innerHTML = '';
  for (const chk of data.checks || []) {
    const item = document.createElement('div');
    item.className = 'check-item';

    const top = document.createElement('div');
    top.className = 'check-top';
    const badge = document.createElement('span');
    badge.className = `badge badge-${chk.severity || 'info'}`;
    badge.textContent = chk.severity || 'info';
    const titleEl = document.createElement('span');
    titleEl.className = 'check-title';
    titleEl.textContent = chk.title;
    top.append(badge, titleEl);

    const detail = document.createElement('p');
    detail.className = 'check-detail';
    detail.textContent = chk.detail;

    const fix = document.createElement('p');
    fix.className = 'check-fix';
    fix.textContent = `Fix: ${chk.fix}`;

    item.append(top, detail, fix);
    list.appendChild(item);
  }

  if (data.recommendedPack) {
    const recTitle = document.getElementById('rec-pack-title');
    const recPrice = document.getElementById('rec-pack-price');
    const recReason = document.getElementById('rec-pack-reason');
    if (recTitle) recTitle.textContent = data.recommendedPack.name;
    if (recPrice) recPrice.textContent = data.recommendedPack.price;
    if (recReason) recReason.textContent = data.recommendedPack.reason;
    const recKey = data.recommendedPack.offerKey || data.recommendedPack.id || 'pack02';
    const recOffer = OFFER_CATALOG[recKey] || OFFER_CATALOG.pack02;
    const recCta = document.getElementById('rec-pack-cta');
    if (recCta && recOffer) {
      recCta.href = recOffer.url;
      recCta.dataset.offer = recKey;
      recCta.textContent = recOffer.cta;
    }
  }
}

async function runLatexAudit() {
  const title = document.getElementById('latex-title').value.trim() || 'Physics Manuscript';
  const latexText = document.getElementById('latex-input').value;
  const btn = document.getElementById('btn-run-latex-audit');
  const alertBox = document.getElementById('linter-alert');
  alertBox.classList.add('hidden');

  btn.disabled = true;
  btn.textContent = 'Auditing 8 Checks...';

  try {
    const resp = await fetch('/api/latex-audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, latexText })
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data && Array.isArray(data.checks)) {
        renderLatexAuditReport(data, 'Verified Server Audit');
        return;
      }
    }
    const localData = runLocalLatexAuditFallback({ title, latexText });
    renderLatexAuditReport(localData, 'Local Browser Engine');
  } catch {
    const localData = runLocalLatexAuditFallback({ title, latexText });
    renderLatexAuditReport(localData, 'Local Browser Engine');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Run 8-Check Equation Audit';
  }
}

function escapeHtmlLab(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function runLatexAutoFix() {
  const inputEl = document.getElementById('latex-input');
  const latexText = inputEl.value;
  if (!latexText.trim()) {
    alert('Paste a LaTeX physics snippet or click "Load Flawed Sample" first.');
    return;
  }
  const btn = document.getElementById('btn-autofix-latex');
  const summaryEl = document.getElementById('autofix-summary');
  const alertBox = document.getElementById('linter-alert');
  if (alertBox) alertBox.classList.add('hidden');
  const title = document.getElementById('latex-title').value.trim() || 'Physics Manuscript';
  btn.disabled = true;
  btn.textContent = 'Auto-Fixing…';

  try {
    const resp = await fetch('/api/latex-autofix', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, latexText })
    });
    if (!resp.ok) {
      const errBody = await resp.json().catch(() => ({}));
      throw new Error(errBody.error || `HTTP ${resp.status}`);
    }
    const data = await resp.json();
    inputEl.value = data.fixedLatex || latexText;
    renderLatexAuditReport(data.audit, `Server Auto-Fix (${data.fixCount} Applied)`);
    if (summaryEl) {
      const bullets = (data.appliedFixes || [])
        .map((item) => `<li style="margin:3px 0;">${escapeHtmlLab(item)}</li>`)
        .join('');
      const headline = data.fixCount > 0
        ? `<strong>Auto-Fix Complete:</strong> Score <strong>${data.beforeScore}</strong> → <strong>${data.afterScore} / 100</strong> (${data.fixCount} deterministic repair${data.fixCount === 1 ? '' : 's'} applied)`
        : `<strong>No Repairs Needed:</strong> Manuscript stayed at <strong>${data.afterScore} / 100</strong>.`;
      summaryEl.innerHTML = `${headline}${bullets ? `<ul style="margin:8px 0 0 18px;padding:0;">${bullets}</ul>` : ''}`;
      summaryEl.classList.remove('hidden');
    }
  } catch (err) {
    if (summaryEl) {
      summaryEl.innerHTML = `<strong>Auto-Fix Failed:</strong> ${escapeHtmlLab(err.message || 'Server unreachable')}`;
      summaryEl.classList.remove('hidden');
    }
  } finally {
    btn.disabled = false;
    btn.textContent = 'Auto-Fix LaTeX Issues ✨';
  }
}

async function copyLatexText() {
  const inputEl = document.getElementById('latex-input');
  const btn = document.getElementById('btn-copy-latex');
  if (!inputEl.value.trim()) return;
  try {
    await navigator.clipboard.writeText(inputEl.value);
    btn.textContent = 'Copied ✓';
    setTimeout(() => { btn.textContent = 'Copy .tex'; }, 1600);
  } catch {
    inputEl.select();
    document.execCommand('copy');
    btn.textContent = 'Copied ✓';
    setTimeout(() => { btn.textContent = 'Copy .tex'; }, 1600);
  }
}

function downloadLatexFile() {
  const text = document.getElementById('latex-input').value;
  if (!text.trim()) return;
  const rawTitle = (document.getElementById('latex-title').value || 'manuscript').trim();
  const slug = rawTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'manuscript';
  const blob = new Blob([text], { type: 'application/x-tex;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}-autofixed.tex`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function recordCanvasVideoClip() {
  if (state.recording) return;
  const btn = document.getElementById('btn-record-webm');
  if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
    if (btn) {
      btn.textContent = 'WebM Unsupported';
      setTimeout(() => { btn.textContent = 'Record 5s WebM'; }, 2000);
    }
    return;
  }

  let mimeType = 'video/webm;codecs=vp9';
  if (typeof MediaRecorder.isTypeSupported === 'function' && !MediaRecorder.isTypeSupported(mimeType)) {
    mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ? 'video/webm;codecs=vp8' : 'video/webm';
  }

  let recorder;
  try {
    const stream = canvas.captureStream(30);
    recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 6_000_000 } : undefined);
  } catch {
    if (btn) {
      btn.textContent = 'Record Unavailable';
      setTimeout(() => { btn.textContent = 'Record 5s WebM'; }, 2000);
    }
    return;
  }

  const chunks = [];
  state.recording = true;
  if (!state.playing) {
    state.playing = true;
    const playBtn = document.getElementById('btn-sim-play');
    if (playBtn) playBtn.textContent = 'Pause';
  }

  let remaining = 5;
  if (btn) {
    btn.disabled = true;
    btn.textContent = `Recording ${remaining}s…`;
  }
  const timer = setInterval(() => {
    remaining -= 1;
    if (remaining > 0 && btn) btn.textContent = `Recording ${remaining}s…`;
  }, 1000);

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };
  recorder.onstop = () => {
    clearInterval(timer);
    state.recording = false;
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Record 5s WebM';
    }
    const blob = new Blob(chunks, { type: 'video/webm' });
    if (blob.size > 0) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `yibai-lab-${state.activeModel}-${state.themeKey}-1080p.webm`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
  };

  recorder.start(250);
  setTimeout(() => {
    if (recorder.state !== 'inactive') recorder.stop();
  }, 5050);
}

// ---------------------------------------------------------------------------
// Wire UI Events & Initialization
// ---------------------------------------------------------------------------
function switchTab(tabKey) {
  state.activeTab = tabKey;
  const isSandbox = tabKey === 'sandbox';
  const sandboxPanel = document.getElementById('panel-sandbox');
  const linterPanel = document.getElementById('panel-linter');
  const linterDetails = document.getElementById('lab-linter-section');
  if (sandboxPanel) sandboxPanel.classList.toggle('hidden', !isSandbox);
  if (linterPanel) linterPanel.classList.toggle('hidden', isSandbox);
  if (!isSandbox && linterDetails) {
    linterDetails.open = true;
    linterDetails.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const btnSandbox = document.getElementById('tab-btn-sandbox');
  const btnLinter = document.getElementById('tab-btn-linter');
  if (btnSandbox) {
    btnSandbox.classList.toggle('active', isSandbox);
    btnSandbox.setAttribute('aria-selected', String(isSandbox));
  }
  if (btnLinter) {
    btnLinter.classList.toggle('active', !isSandbox);
    btnLinter.setAttribute('aria-selected', String(!isSandbox));
  }
}

function selectModel(modelKey) {
  if (!MODEL_META[modelKey]) return;
  state.activeModel = modelKey;
  document.querySelectorAll('.model-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.model === modelKey);
  });
  document.querySelectorAll('#lab-featured-strip .featured-chip').forEach((chip) => {
    const isActive = chip.dataset.model === modelKey;
    chip.classList.toggle('active', isActive);
    chip.setAttribute('aria-pressed', String(isActive));
  });
  const eqBtn = document.getElementById('btn-copy-latex-eq');
  if (eqBtn && MODEL_EQUATIONS[modelKey]) {
    eqBtn.title = MODEL_EQUATIONS[modelKey].replace(/\s+/g, ' ').trim();
  }
  if (typeof window !== 'undefined' && window.history && typeof window.history.replaceState === 'function' && /^https?:/.test(window.location.protocol)) {
    window.history.replaceState(null, '', '/lab?model=' + state.activeModel + '&theme=' + state.themeKey);
  }
  renderControlsAndTelemetry();
}

function applyTheme(themeKey) {
  state.themeKey = themeKey === 'paper' ? 'paper' : 'dark';
  const isPaper = state.themeKey === 'paper';
  const shell = document.getElementById('studio-shell');
  if (shell) shell.classList.toggle('paper-mode', isPaper);
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('paper-mode', isPaper);
  }
  const btn = document.getElementById('btn-theme-toggle');
  if (btn) {
    btn.setAttribute('aria-pressed', String(isPaper));
    btn.textContent = isPaper ? 'Switch to Dark' : 'Switch to Light Paper';
  }
}

function toggleTheme() {
  applyTheme(state.themeKey === 'dark' ? 'paper' : 'dark');
}

async function copyTextWithFallback(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // fall through to textarea copy fallback
  }
  const tmp = document.createElement('textarea');
  tmp.value = text;
  tmp.setAttribute('readonly', '');
  tmp.style.position = 'fixed';
  tmp.style.opacity = '0';
  document.body.appendChild(tmp);
  tmp.select();
  try { document.execCommand('copy'); } catch { /* ignore */ }
  tmp.remove();
}

async function shareCurrentModel() {
  const shareUrl = `${window.location.origin}/lab?model=${state.activeModel}&theme=${state.themeKey}`;
  const btn = document.getElementById('btn-share-model');
  await copyTextWithFallback(shareUrl);
  if (btn) {
    btn.textContent = 'Copied Link ✓';
    setTimeout(() => { btn.textContent = 'Copy Share Link'; }, 1800);
  }
}

async function copyModelLink() {
  const modelUrl = `${window.location.origin}/lab?model=${state.activeModel}&theme=${state.themeKey}`;
  const btn = document.getElementById('btn-copy-model-link');
  await copyTextWithFallback(modelUrl);
  if (btn) {
    const orig = btn.dataset.origLabel || 'Copy Model Link';
    btn.dataset.origLabel = orig;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = orig; }, 1800);
  }
}

async function copyGoverningEquation() {
  const eq = MODEL_EQUATIONS[state.activeModel];
  const btn = document.getElementById('btn-copy-latex-eq');
  if (!eq) return;
  await copyTextWithFallback(eq);
  if (btn) {
    const orig = btn.dataset.origLabel || 'Copy Governing LaTeX Equation';
    btn.dataset.origLabel = orig;
    btn.textContent = 'Copied LaTeX!';
    setTimeout(() => { btn.textContent = orig; }, 1800);
  }
}

function downloadCanvasPng() {
  const filename = `yibai-lab-${state.activeModel}-${state.themeKey}-1080p.png`;
  const triggerDownload = (url) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  if (canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const objUrl = URL.createObjectURL(blob);
      triggerDownload(objUrl);
      setTimeout(() => URL.revokeObjectURL(objUrl), 4000);
    }, 'image/png');
  } else {
    triggerDownload(canvas.toDataURL('image/png'));
  }
}

function handleModelAction() {
  if (state.activeModel === 'photonic') {
    state.photonic.simTime = state.photonic.tJump - 0.14;
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
  } else if (state.activeModel === 'joukowsky') {
    const q = computeJoukowskyQuantities();
    state.joukowsky.gamma = Number(q.gammaKutta.toFixed(2));
    const gSlider = document.getElementById('ctrl-gamma');
    const gVal = document.getElementById('ctrl-gamma-val');
    if (gSlider) gSlider.value = String(state.joukowsky.gamma);
    if (gVal) gVal.textContent = state.joukowsky.gamma.toFixed(2);
    updateTelemetryOnly();
  } else if (state.activeModel === 'calculus') {
    state.calculus.sweeping = !state.calculus.sweeping;
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
  } else if (state.activeModel === 'dct') {
    state.dct.kWaves = 1;
    state.dct.sweepAccum = 0;
    state.dct.autoSweep = true;
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    renderControlsAndTelemetry();
  } else if (state.activeModel === 'bloch') {
    state.bloch.simTime = 0;
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    updateTelemetryOnly();
  } else if (state.activeModel === 'ssh') {
    const isTopo = state.ssh.w > state.ssh.v;
    state.ssh.v = isTopo ? 1.45 : 0.65;
    state.ssh.w = isTopo ? 0.65 : 1.45;
    state.ssh.cacheKey = '';
    renderControlsAndTelemetry();
  } else if (state.activeModel === 'hofstadter') {
    state.hofstadter.presetIdx = (state.hofstadter.presetIdx + 1) % HOFSTADTER_PRESETS.length;
    const preset = HOFSTADTER_PRESETS[state.hofstadter.presetIdx];
    state.hofstadter.p = preset.p;
    state.hofstadter.q = preset.q;
    renderControlsAndTelemetry();
  } else if (state.activeModel === 'ecc') {
    state.ecc.animTime = 0.0;
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    updateTelemetryOnly();
  } else if (state.activeModel === 'mohr') {
    const q = computeMohrQuantities();
    state.mohr.thetaDeg = Math.max(-90, Math.min(90, Math.round(q.thetaPDeg)));
    const tSlider = document.getElementById('ctrl-mohr-theta');
    const tVal = document.getElementById('ctrl-mohr-theta-val');
    if (tSlider) tSlider.value = String(state.mohr.thetaDeg);
    if (tVal) tVal.textContent = `${state.mohr.thetaDeg.toFixed(0)}°`;
    updateTelemetryOnly();
  } else if (state.activeModel === 'saddle') {
    state.saddle.animStep = 0.0;
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    updateTelemetryOnly();
  } else if (state.activeModel === 'double_pendulum') {
    resetDoublePendulumRun();
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    updateTelemetryOnly();
  } else if (state.activeModel === 'fourier_epicycles') {
    state.fourier_epicycles.phase = 0.0;
    state.fourier_epicycles.trace = [];
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    updateTelemetryOnly();
  } else if (state.activeModel === 'lorenz_attractor') {
    resetLorenzRun();
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    updateTelemetryOnly();
  } else if (state.activeModel === 'wave_interference') {
    state.wave_interference.visibility = state.wave_interference.visibility > 0.5 ? 0.0 : 1.0;
    const vSlider = document.getElementById('ctrl-wi-v');
    const vVal = document.getElementById('ctrl-wi-v-val');
    if (vSlider) vSlider.value = String(state.wave_interference.visibility);
    if (vVal) vVal.textContent = state.wave_interference.visibility.toFixed(2);
    updateTelemetryOnly();
  } else if (state.activeModel === 'black_hole_lensing') {
    state.black_hole_lensing.ys = Math.abs(state.black_hole_lensing.ys) < 0.08 ? 0.35 : 0.0;
    state.black_hole_lensing.cacheKey = '';
    const ysSlider = document.getElementById('ctrl-bh-ys');
    const ysVal = document.getElementById('ctrl-bh-ys-val');
    if (ysSlider) ysSlider.value = String(state.black_hole_lensing.ys);
    if (ysVal) ysVal.textContent = `${state.black_hole_lensing.ys >= 0 ? '+' : ''}${state.black_hole_lensing.ys.toFixed(2)}`;
    updateTelemetryOnly();
  } else if (state.activeModel === 'coupled_oscillators') {
    const a = state.coupled_oscillators.alpha;
    const nextAlpha = (Math.abs(a) < 0.2) ? 1.0 : (a > 0.5 ? -1.0 : 0.0);
    state.coupled_oscillators.alpha = nextAlpha;
    resetCoupledOscillators();
    const aSlider = document.getElementById('ctrl-co-alpha');
    const aVal = document.getElementById('ctrl-co-alpha-val');
    if (aSlider) aSlider.value = String(nextAlpha);
    if (aVal) aVal.textContent = `${nextAlpha >= 0 ? '+' : ''}${nextAlpha.toFixed(2)}`;
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    updateTelemetryOnly();
  } else if (state.activeModel === 'maxwell_em_wave') {
    state.maxwell_em_wave.sourceMode = state.maxwell_em_wave.sourceMode === 'cw' ? 'pulse' : 'cw';
    const sel = document.getElementById('ctrl-em-source');
    if (sel) sel.value = state.maxwell_em_wave.sourceMode;
    resetMaxwellEm(true);
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    updateTelemetryOnly();
  } else if (state.activeModel === 'quantum_harmonic_oscillator') {
    state.quantum_harmonic_oscillator.mode = state.quantum_harmonic_oscillator.mode === 'coherent' ? 'eigenstate' : 'coherent';
    const sel = document.getElementById('ctrl-qho-mode');
    if (sel) sel.value = state.quantum_harmonic_oscillator.mode;
    updateTelemetryOnly();
  } else if (state.activeModel === 'navier_stokes_vortex') {
    const ns = state.navier_stokes_vortex;
    const isDipole = ns.gamma1 * ns.gamma2 < 0;
    if (isDipole) {
      ns.preset = 'corotating';
      ns.gamma1 = 5.0;
      ns.gamma2 = 5.0;
      ns.nu = 0.045;
    } else {
      ns.preset = 'dipole';
      ns.gamma1 = 5.0;
      ns.gamma2 = -5.0;
      ns.nu = 0.035;
    }
    resetNavierStokes(true);
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    renderControlsAndTelemetry();
  } else if (state.activeModel === 'schrodinger_tunneling') {
    resetSchrodinger(false);
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    updateTelemetryOnly();
  } else if (state.activeModel === 'kepler_three_body') {
    const order = ['figure8', 'trojan', 'slingshot'];
    const curIdx = order.indexOf(state.kepler_three_body.preset);
    state.kepler_three_body.preset = order[(curIdx + 1) % order.length];
    resetThreeBody(true);
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    renderControlsAndTelemetry();
  } else if (state.activeModel === 'ising_2d_phase_transition') {
    randomizeIsing(true);
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    updateTelemetryOnly();
  } else if (state.activeModel === 'foucault_pendulum_coriolis') {
    const fp = state.foucault_pendulum_coriolis;
    fp.presetIdx = (fp.presetIdx + 1) % FOUCAULT_PRESETS.length;
    fp.latDeg = FOUCAULT_PRESETS[fp.presetIdx].lat;
    resetFoucault(true);
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    renderControlsAndTelemetry();
  } else if (state.activeModel === 'navier_stokes_karman_vortex') {
    const kv = state.navier_stokes_karman_vortex;
    const regimes = [30, 64, 140, 240];
    const idx = regimes.findIndex((rVal) => Math.abs(rVal - kv.reynolds) < 10);
    kv.reynolds = regimes[(idx + 1) % regimes.length];
    resetKarmanVortex(true);
    state.playing = true;
    document.getElementById('btn-sim-play').textContent = 'Pause';
    renderControlsAndTelemetry();
  }
}

function resetCurrentModel() {
  if (state.activeModel === 'photonic') {
    state.photonic.n2Ratio = 2.0;
    state.photonic.k0 = 4.6;
    state.photonic.simTime = 2.4;
  } else if (state.activeModel === 'joukowsky') {
    state.joukowsky.alphaDeg = 10.0;
    state.joukowsky.gamma = 4.15;
    state.joukowsky.particleCount = 140;
    initJoukParticles(140);
  } else if (state.activeModel === 'calculus') {
    state.calculus.x0 = 0.5;
    state.calculus.ecc = 0.72;
    state.calculus.tangentT = 1.1;
    state.calculus.sweeping = false;
  } else if (state.activeModel === 'dct') {
    state.dct.kWaves = 14;
    state.dct.pattern = 'interferogram';
    state.dct.autoSweep = false;
  } else if (state.activeModel === 'bloch') {
    state.bloch.omega = 3.4;
    state.bloch.gamma1 = 0.22;
    state.bloch.gammaPhi = 0.35;
    state.bloch.simTime = 2.2;
  } else if (state.activeModel === 'ssh') {
    state.ssh.v = 0.65;
    state.ssh.w = 1.45;
    state.ssh.mz = 0.0;
    state.ssh.kCursor = 0.8;
    state.ssh.cacheKey = '';
  } else if (state.activeModel === 'hofstadter') {
    state.hofstadter.q = 8;
    state.hofstadter.p = 3;
    state.hofstadter.t2Ratio = 1.0;
    state.hofstadter.kyPhase = 0.35;
    state.hofstadter.presetIdx = 0;
  } else if (state.activeModel === 'ecc') {
    state.ecc.a = -1.0;
    state.ecc.b = 1.0;
    state.ecc.xP = -0.8;
    state.ecc.k = 4;
    state.ecc.animTime = 0.0;
  } else if (state.activeModel === 'mohr') {
    state.mohr.sigmaX = 65;
    state.mohr.sigmaY = -25;
    state.mohr.tauXY = 42;
    state.mohr.thetaDeg = -18;
    state.mohr.loadRatio = 0.88;
    state.mohr.slenderness = 110;
    state.mohr.phase = 0.0;
  } else if (state.activeModel === 'saddle') {
    state.saddle.lr = 0.08;
    state.saddle.beta = 0.86;
    state.saddle.y0 = 0.03;
    state.saddle.x0 = 1.75;
    state.saddle.animStep = 0.0;
    state.saddle.trajKey = '';
  } else if (state.activeModel === 'double_pendulum') {
    state.double_pendulum.m2Ratio = 1.0;
    state.double_pendulum.l2Ratio = 1.0;
    state.double_pendulum.g = 9.8;
    resetDoublePendulumRun();
  } else if (state.activeModel === 'fourier_epicycles') {
    state.fourier_epicycles.nHarmonics = 12;
    state.fourier_epicycles.shape = 'trefoil';
    state.fourier_epicycles.speed = 0.85;
    state.fourier_epicycles.phase = 0.0;
    state.fourier_epicycles.trace = [];
    state.fourier_epicycles.cacheKey = '';
  } else if (state.activeModel === 'lorenz_attractor') {
    state.lorenz_attractor.sigma = 10.0;
    state.lorenz_attractor.rho = 28.0;
    state.lorenz_attractor.beta = 2.667;
    state.lorenz_attractor.yawDeg = 32;
    state.lorenz_attractor.logDx0 = -4.0;
    resetLorenzRun();
  } else if (state.activeModel === 'wave_interference') {
    state.wave_interference.lambdaNm = 532;
    state.wave_interference.dUm = 100;
    state.wave_interference.LCm = 100;
    state.wave_interference.visibility = 1.0;
    state.wave_interference.phase = 0.0;
  } else if (state.activeModel === 'black_hole_lensing') {
    state.black_hole_lensing.rs = 1.0;
    state.black_hole_lensing.ys = 0.35;
    state.black_hole_lensing.glow = 0.80;
    state.black_hole_lensing.tiltDeg = 22;
    state.black_hole_lensing.phase = 0.0;
    state.black_hole_lensing.cacheKey = '';
  } else if (state.activeModel === 'coupled_oscillators') {
    state.coupled_oscillators.k = 4.0;
    state.coupled_oscillators.kc = 0.6;
    state.coupled_oscillators.gamma = 0.00;
    state.coupled_oscillators.alpha = 0.0;
    resetCoupledOscillators();
  } else if (state.activeModel === 'maxwell_em_wave') {
    state.maxwell_em_wave.n2 = 2.0;
    state.maxwell_em_wave.lambdaCells = 34;
    state.maxwell_em_wave.slabWidth = 64;
    state.maxwell_em_wave.sourceMode = 'cw';
    resetMaxwellEm(true);
  } else if (state.activeModel === 'quantum_harmonic_oscillator') {
    state.quantum_harmonic_oscillator.mode = 'coherent';
    state.quantum_harmonic_oscillator.n = 2;
    state.quantum_harmonic_oscillator.alphaAbs = 1.6;
    state.quantum_harmonic_oscillator.omega = 1.2;
    state.quantum_harmonic_oscillator.simTime = 0.65;
  } else if (state.activeModel === 'navier_stokes_vortex') {
    state.navier_stokes_vortex.preset = 'dipole';
    state.navier_stokes_vortex.gamma1 = 5.0;
    state.navier_stokes_vortex.gamma2 = -5.0;
    state.navier_stokes_vortex.nu = 0.035;
    state.navier_stokes_vortex.d0 = 2.0;
    resetNavierStokes(true);
  } else if (state.activeModel === 'schrodinger_tunneling') {
    state.schrodinger_tunneling.v0 = 10.0;
    state.schrodinger_tunneling.width = 0.9;
    state.schrodinger_tunneling.k0 = 4.3;
    resetSchrodinger(true);
  } else if (state.activeModel === 'kepler_three_body') {
    state.kepler_three_body.preset = 'figure8';
    state.kepler_three_body.deltaM = 0.0;
    state.kepler_three_body.speedScale = 1.0;
    state.kepler_three_body.trailLen = 280;
    resetThreeBody(true);
  } else if (state.activeModel === 'ising_2d_phase_transition') {
    state.ising_2d_phase_transition.phasePreset = 'critical';
    state.ising_2d_phase_transition.tempRatio = 0.96;
    state.ising_2d_phase_transition.extField = 0.0;
    state.ising_2d_phase_transition.sweepsPerFrame = 4;
    resetIsing(true);
  } else if (state.activeModel === 'foucault_pendulum_coriolis') {
    state.foucault_pendulum_coriolis.latDeg = 48.86;
    state.foucault_pendulum_coriolis.speedScale = 1.0;
    state.foucault_pendulum_coriolis.trailLen = 1100;
    state.foucault_pendulum_coriolis.presetIdx = 0;
    resetFoucault(true);
  } else if (state.activeModel === 'navier_stokes_karman_vortex') {
    state.navier_stokes_karman_vortex.reynolds = 140;
    state.navier_stokes_karman_vortex.stepsPerFrame = 6;
    resetKarmanVortex(true);
  }
  state.playing = true;
  renderControlsAndTelemetry();
}

function initLab() {
  initJoukParticles(state.joukowsky.particleCount);
  resetDoublePendulumRun();
  resetLorenzRun();
  resetCoupledOscillators();
  resetMaxwellEm(true);
  resetNavierStokes(true);
  resetSchrodinger(true);
  resetThreeBody(true);
  resetIsing(true);
  resetFoucault(true);
  resetKarmanVortex(true);

  document.querySelectorAll('.lab-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  document.querySelectorAll('.model-pill').forEach((pill) => {
    pill.addEventListener('click', () => selectModel(pill.dataset.model));
  });

  document.querySelectorAll('#lab-featured-strip .featured-chip').forEach((chip) => {
    chip.addEventListener('click', () => selectModel(chip.dataset.model));
  });

  document.getElementById('btn-theme-toggle').addEventListener('click', toggleTheme);
  document.getElementById('btn-download-png').addEventListener('click', downloadCanvasPng);
  const recordBtn = document.getElementById('btn-record-webm');
  if (recordBtn) recordBtn.addEventListener('click', recordCanvasVideoClip);
  const shareBtn = document.getElementById('btn-share-model');
  if (shareBtn) shareBtn.addEventListener('click', shareCurrentModel);
  const copyModelLinkBtn = document.getElementById('btn-copy-model-link');
  if (copyModelLinkBtn) copyModelLinkBtn.addEventListener('click', copyModelLink);
  const copyEqBtn = document.getElementById('btn-copy-latex-eq');
  if (copyEqBtn) {
    copyEqBtn.addEventListener('click', copyGoverningEquation);
    if (MODEL_EQUATIONS[state.activeModel]) {
      copyEqBtn.title = MODEL_EQUATIONS[state.activeModel].replace(/\s+/g, ' ').trim();
    }
  }
  document.querySelectorAll('[data-copy-code]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.getAttribute('data-copy-code') || '';
      if (!code) return;
      await copyTextWithFallback(code);
      const orig = btn.dataset.origLabel || btn.textContent;
      btn.dataset.origLabel = orig;
      btn.textContent = `Copied ${code}!`;
      setTimeout(() => { btn.textContent = orig; }, 1800);
    });
  });
  document.getElementById('btn-sim-action').addEventListener('click', handleModelAction);
  document.getElementById('btn-sim-reset').addEventListener('click', resetCurrentModel);
  document.getElementById('btn-sim-play').addEventListener('click', () => {
    state.playing = !state.playing;
    document.getElementById('btn-sim-play').textContent = state.playing ? 'Pause' : 'Play';
  });
  document.getElementById('btn-jump-linter').addEventListener('click', () => {
    const linterDetails = document.getElementById('lab-linter-section');
    const linterPanel = document.getElementById('panel-linter');
    if (linterPanel) linterPanel.classList.remove('hidden');
    if (linterDetails) {
      linterDetails.open = true;
      linterDetails.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (!document.getElementById('latex-input').value.trim()) {
      document.getElementById('latex-input').value = SAMPLE_TOPOLOGICAL_LATEX;
    }
  });

  // Panel 2 Linter controls
  document.getElementById('btn-load-sample').addEventListener('click', () => {
    document.getElementById('latex-title').value = 'SSH & Haldane Topological Hamiltonian Draft';
    document.getElementById('latex-input').value = SAMPLE_TOPOLOGICAL_LATEX;
    const summaryEl = document.getElementById('autofix-summary');
    if (summaryEl) summaryEl.classList.add('hidden');
    runLatexAudit();
  });

  document.getElementById('btn-load-clean-sample').addEventListener('click', () => {
    document.getElementById('latex-title').value = 'Clean SSH Topological Winding Paper (APS/PRB)';
    document.getElementById('latex-input').value = SAMPLE_CLEAN_LATEX;
    const summaryEl = document.getElementById('autofix-summary');
    if (summaryEl) summaryEl.classList.add('hidden');
    runLatexAudit();
  });

  document.getElementById('btn-run-latex-audit').addEventListener('click', runLatexAudit);
  const autoFixBtn = document.getElementById('btn-autofix-latex');
  if (autoFixBtn) autoFixBtn.addEventListener('click', runLatexAutoFix);
  const copyTexBtn = document.getElementById('btn-copy-latex');
  if (copyTexBtn) copyTexBtn.addEventListener('click', copyLatexText);
  const downloadTexBtn = document.getElementById('btn-download-latex');
  if (downloadTexBtn) downloadTexBtn.addEventListener('click', downloadLatexFile);
  document.getElementById('btn-clear-latex').addEventListener('click', () => {
    document.getElementById('latex-input').value = '';
    document.getElementById('latex-results').classList.add('hidden');
    document.getElementById('latex-empty').classList.remove('hidden');
    const summaryEl = document.getElementById('autofix-summary');
    if (summaryEl) summaryEl.classList.add('hidden');
    document.getElementById('audit-engine-badge').textContent = 'Ready';
    document.getElementById('audit-engine-badge').className = 'badge badge-info';
  });

  // Deep link support (?tab=linter or #linter, ?model=photonic|joukowsky|calculus|dct|bloch|ssh|hofstadter|ecc|mohr|saddle|double_pendulum|fourier_epicycles|lorenz_attractor|wave_interference|black_hole_lensing|coupled_oscillators|maxwell_em_wave|quantum_harmonic_oscillator|navier_stokes_vortex|schrodinger_tunneling|kepler_three_body|ising_2d_phase_transition|foucault_pendulum_coriolis|navier_stokes_karman_vortex, ?theme=paper)
  const params = new URLSearchParams(window.location.search);
  const reqTheme = params.get('theme');
  if (reqTheme === 'paper' || reqTheme === 'dark') {
    applyTheme(reqTheme);
  }
  const reqModel = params.get('model');
  if (reqModel && MODEL_META[reqModel]) {
    selectModel(reqModel);
  } else {
    renderControlsAndTelemetry();
  }

  if (params.get('tab') === 'linter' || window.location.hash === '#linter') {
    switchTab('linter');
  }

  window.requestAnimationFrame(tick);
}

initLab();
