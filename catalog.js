// Syllabus lessons per subject, in official syllabus order.
// Each catalog entry below has a lesson id (like "04") that points at one of these ids.
// Maths: P = Pure (Combined Maths I), A = Applied (Combined Maths II).
window.SIM_LESSONS = {
  phy: [
    ["01", "Measurement"],
    ["02", "Mechanics"],
    ["03", "Oscillations and Waves"],
    ["04", "Thermal Physics"],
    ["05", "Gravitational Field"],
    ["06", "Electric Field"],
    ["07", "Magnetic Field"],
    ["08", "Current Electricity"],
    ["09", "Electronics"],
    ["10", "Mechanical Properties of Matter"],
    ["11", "Matter and Radiation"]
  ],
  chem: [
    ["01", "Atomic Structure"],
    ["02", "Bonding and Structure"],
    ["03", "Chemical Calculations"],
    ["04", "Gaseous State of Matter"],
    ["05", "Energetics"],
    ["06", "Chemistry of s, p and d Block Elements"],
    ["07", "Basic Concepts of Organic Chemistry"],
    ["08", "Hydrocarbons and Halohydrocarbons"],
    ["09", "Oxygen Containing Organic Compounds"],
    ["10", "Nitrogen Containing Organic Compounds"],
    ["11", "Chemical Kinetics"],
    ["12", "Equilibrium"],
    ["13", "Electrochemistry"],
    ["14", "Industrial Chemistry and Environmental Pollution"]
  ],
  math: [
    ["P01", "Real Number System"],
    ["P02", "Single-variable Functions"],
    ["P03", "Quadratic Functions"],
    ["P04", "Polynomial Functions"],
    ["P05", "Partial Fractions"],
    ["P06", "Index and Logarithmic Laws"],
    ["P07", "Inequalities"],
    ["P08", "Angular Measures"],
    ["P09", "Trigonometric Functions"],
    ["P10", "Trigonometric Identities"],
    ["P11", "Sine and Cosine Rules"],
    ["P12", "Inverse Trigonometric Functions"],
    ["P13", "Limits"],
    ["P14", "Differentiation"],
    ["P15", "Applications of Derivatives"],
    ["P16", "Integration"],
    ["P17", "Rectangular Cartesian Coordinates"],
    ["P18", "Straight Lines"],
    ["P19", "Mathematical Induction"],
    ["P20", "Finite Series"],
    ["P21", "Infinite Series"],
    ["P22", "Binomial Expansion"],
    ["P23", "Complex Numbers"],
    ["P24", "Permutations and Combinations"],
    ["P25", "Matrices"],
    ["P26", "Equation of a Circle"],
    ["P27", "Geometric Properties of Circles"],
    ["A01", "Velocity–time (v-t) graphs"],
    ["A02", "Relative v-t graphs"],
    ["A03", "Vectors"],
    ["A04", "Dot product"],
    ["A05", "Force and line of action"],
    ["A06", "Forces in i, j form"],
    ["A07", "Forces on a particle"],
    ["A08", "Forces on rigid bodies"],
    ["A09", "Pulleys"],
    ["A10", "F = ma"],
    ["A11", "Relative velocity"],
    ["A12", "Projectiles"],
    ["A13", "Joints (jointed rods)"],
    ["A14", "Friction"],
    ["A15", "Bow's notation"],
    ["A16", "Power (H = pv)"],
    ["A17", "Circular motion"],
    ["A18", "Impulse"],
    ["A19", "Collisions"],
    ["A20", "Simple harmonic motion"],
    ["A21", "Centre of gravity"],
    ["A22", "Statistics"],
    ["A23", "Probability"]
  ]
};

window.SIM_CATALOG = {
  "PHY-01-01": {
    subject: "phy",
    lesson: "02",
    title: "Projectile Motion & Drag Sandbox",
    type: "sim", // "sim" for interactive HTML, "video" for MP4/WebM
    file: "phy/phy-01-01.html",
    notes: "Adjust launch velocity, angle, and air drag coefficient."
  },
  "PHY-01-02": {
    subject: "phy",
    lesson: "04",
    title: "Gas thermometer",
    type: "sim", // "sim" for interactive HTML, "video" for MP4/WebM
    file: "phy/phy-01-02.html",
    notes: "Adjust the parameters"
  },
    "PHY-01-03": {
    subject: "phy",
    lesson: "04",
    title: "Gas thermometer(C. Pressure)",
    type: "sim", // "sim" for interactive HTML, "video" for MP4/WebM
    file: "phy/phy-01-03.html",
    notes: "Adjust the parameters"
  },
  "PHY-01-04": {
    subject: "phy",
    lesson: "04",
    title: "Platinum Resistance Thermometer",
    type: "sim", // "sim" for interactive HTML, "video" for MP4/WebM
    file: "phy/phy-01-04.html",
    notes: "Adjust the parameters"
  },
  "PHY-01-05": {
    subject: "phy",
    lesson: "04",
    title: "Thermocouple Thermometer",
    type: "sim", // "sim" for interactive HTML, "video" for MP4/WebM
    file: "phy/phy-01-05.html",
    notes: "Adjust the parameters"
  },
  "PHY-01-06": {
    subject: "phy",
    lesson: "04",
    title: "Thermistor Thermometer",
    type: "sim", // "sim" for interactive HTML, "video" for MP4/WebM
    file: "phy/phy-01-06.html",
    notes: "Adjust the parameters"
  },
  "PHY-01-07": {
    subject: "phy",
    lesson: "04",
    title: "Mercury Thermometer",
    type: "sim", // "sim" for interactive HTML, "video" for MP4/WebM
    file: "phy/phy-01-07.html",
    notes: "Adjust the parameters"
  },




  "CHM-01-01": {
    subject: "chem",
    lesson: "01",
    title: "Carbon sp2 Hybridization",
    type: "video",
    file: "chem/chm-01-01.mp4",
    notes: "Drop your Manim/Blender MP4 file at chem/chm-01-01.mp4 to test video playback."
  },
  "CHM-01-02": {
    subject: "chem",
    lesson: "01",
    title: "S orbital",
    type: "video",
    file: "chem/chm-01-02.mp4",
    notes: "Drop your Manim/Blender MP4 file at chem/chm-01-01.mp4 to test video playback."
  },
  "CHM-06-01": {
    subject: "chem",
    lesson: "06",
    title: "How graphite is formed",
    type: "video",
    file: "chem/chm-06-01.mp4",
    notes: "Drop your Manim/Blender MP4 file at chem/chm-01-01.mp4 to test video playback."
  },
  "CHM-01-03": {
    subject: "chem",
    lesson: "01",
    title: "d orbital",
    type: "video",
    file: "chem/chm-01-03.mp4",
    notes: "Drop your Manim/Blender MP4 file at chem/chm-01-01.mp4 to test video playback."
  },
  "CHM-01-04": {
    subject: "chem",
    lesson: "01",
    title: "p orbital",
    type: "video",
    file: "chem/chm-01-04.mp4",
    notes: "Drop your Manim/Blender MP4 file at chem/chm-01-01.mp4 to test video playback."
  },
  "CHM-05-01": {
    subject: "chem",
    lesson: "05",
    title: "Entropy Definition",
    type: "sim",
    file: "chem/chm-05-01.html",
    notes: ""
  },
  "CHM-11-01": {
    subject: "chem",
    lesson: "11",
    title: "Coupled Stoichiometric Reaction Rates",
    type: "sim",
    file: "chem/chm-11-01.html",
    notes: ""
  },
  "CHM-11-02": {
    subject: "chem",
    lesson: "11",
    title: "Summery",
    type: "sim",
    file: "chem/chm-11-02.html",
    notes: ""
  },
  "CHM-04-01": {
    subject: "chem",
    lesson: "04",
    title: "Summery",
    type: "sim",
    file: "chem/chm-04-01.html",
    notes: ""
  },
  "CHM-06-02": {
    subject: "chem",
    lesson: "06",
    title: "S block Summery",
    type: "sim",
    file: "chem/chm-06-02.html",
    notes: ""
  },
  "CHM-06-03": {
    subject: "chem",
    lesson: "06",
    title: "P block Summery",
    type: "sim",
    file: "chem/chm-06-03.html",
    notes: ""
  },
  "CHM-06-04": {
    subject: "chem",
    lesson: "06",
    title: "Group 15 Tute",
    type: "sim",
    file: "chem/chm-06-04.html",
    notes: ""
  },
  "CHM-13-01": {
    subject: "chem",
    lesson: "13",
    title: "Conductivity",
    type: "sim",
    file: "chem/chm-13-01.html",
    notes: ""
  },
  "CHM-13-02": {
    subject: "chem",
    lesson: "13",
    title: "Electrodes in equlibrium",
    type: "sim",
    file: "chem/chm-13-02.html",
    notes: ""
  },
  "CHM-06-05": {
    subject: "chem",
    lesson: "06",
    title: "Density Variation",
    type: "sim",
    file: "chem/chm-06-05.html",
    notes: ""
  },
  "CHM-06-06": {
    subject: "chem",
    lesson: "06",
    title: "Ostwald Process",
    type: "sim",
    file: "chem/chm-06-06.html",
    notes: ""
  },
  "CHM-01-05": {
    subject: "chem",
    lesson: "01",
    title: "Cathode & Anode ray tubes",
    type: "sim",
    file: "chem/chm-01-05.html",
    notes: ""
  },
  "CHM-02-01": {
    subject: "chem",
    lesson: "02",
    title: "Molecular shapes",
    type: "sim",
    file: "chem/chm-02-01.html",
    notes: ""
  },
  "CHM-06-07": {
    subject: "chem",
    lesson: "06",
    title: "Group 16 Tute",
    type: "sim",
    file: "chem/chm-06-07.html",
    notes: ""
  },
  "CHM-06-08": {
    subject: "chem",
    lesson: "06",
    title: "Group 13 & 14 Tute",
    type: "sim",
    file: "chem/chm-06-08.html",
    notes: ""
  },
  "CHM-06-09": {
    subject: "chem",
    lesson: "06",
    title: "Group 15 Class Tute",
    type: "sim",
    file: "chem/chm-06-09.html",
    notes: ""
  },
  "CHM-06-09": {
    subject: "chem",
    lesson: "06",
    title: "Group 15 Class Tute",
    type: "sim",
    file: "chem/chm-06-09.html",
    notes: ""
  },
  "CHM-06-09": {
    subject: "chem",
    lesson: "06",
    title: "Group 15 Class Tute",
    type: "sim",
    file: "chem/chm-06-09.html",
    notes: ""
  },
  "CHM-05-02": {
    subject: "chem",
    lesson: "05",
    title: "Energetics summery",
    type: "sim",
    file: "chem/chm-05-02.html",
    notes: ""
  },
  "CHM-06-10": {
    subject: "chem",
    lesson: "06",
    title: "Alpha Beta Sulfur",
    type: "sim",
    file: "chem/chm-06-10.html",
    notes: ""
  },
  "CHM-06-11": {
    subject: "chem",
    lesson: "06",
    title: "Acidic properties of Sulfur Dioxide",
    type: "sim",
    file: "chem/chm-06-11.html",
    notes: ""
  },
  "CHM-06-12": {
    subject: "chem",
    lesson: "06",
    title: "Sulfuric contact process",
    type: "sim",
    file: "chem/chm-06-12.html",
    notes: ""
  },











  "MTH-01-01": {
    subject: "Math",
    lesson: "P06",
    title: "Exponentials",
    type: "video",
    file: "Math/mth-01-01.mp4",
    notes: "Create Math/mth-01-01.html to link this slot."
  },
  "MTH-10-01": {
    subject: "Math",
    lesson: "P14",
    title: "Differentiation",
    type: "sim",
    file: "Math/mth-10-01.html",
    notes: ""
  },
   "MTH-10-02": {
    subject: "Math",
    lesson: "P14",
    title: "Differentiation",
    type: "sim",
    file: "Math/mth-10-02.html",
    notes: ""
  },
  "MTH-10-03": {
    subject: "Math",
    lesson: "P14",
    title: "Differentiation",
    type: "sim",
    file: "Math/mth-10-03.html",
    notes: ""
  },
  "MTH-10-04": {
    subject: "Math",
    lesson: "P14",
    title: "Differentiation of Sin Cos",
    type: "sim",
    file: "Math/mth-10-04.html",
    notes: ""
  },
  "MTH-01-02": {
    subject: "Math",
    lesson: "P09",
    title: "Sin Cos Tan Visualized",
    type: "sim",
    file: "Math/mth-01-02.html",
    notes: ""
  },
  "MTH-41-01": {
    subject: "Math",
    lesson: "A14",
    title: "Cone of friction",
    type: "sim",
    file: "Math/mth-41-01.html",
    notes: ""
  }
  
  

};
