/** Programas y lenguajes, por uso. Cada uno tiene su ficha en About y casi todos una demo (components/bench.tsx). */
export type Tool = {
  id: string;
  name: string;
  /** Para qué la uso, en una línea. */
  use: string;
  /** Qué es. */
  what: string;
  /** Dónde se ha usado. Vacío: no sale en ningún proyecto publicado, y así se dice. */
  where?: { text: string; slug?: string };
  site: string;
  /** Logo oficial de la marca, sin tocar. */
  logo?: { src: string; width: number; height: number; /** Letras blancas: necesita su fondo oscuro. */ dark?: boolean };
  /** Demo: qué enseña y qué se puede hacer. */
  does?: string;
  hint?: string;
  /** Imagen fija de la demo. */
  still?: { src: string; alt: string };
};

const still = (id: string, alt: string) => ({ src: `/p/tools/${id}.webp`, alt });
const logo = (file: string, width: number, height: number, dark?: boolean) => ({ src: `/p/tools/logos/${file}`, width, height, dark });
const UAV = "autonomous-uav";

export const GROUPS: { title: string; tools: Tool[] }[] = [
  {
    title: "Design",
    tools: [
      {
        id: "fusion", name: "Fusion 360", use: "CAD for mechanisms and airframes.",
        what: "3D design software by Autodesk.",
        where: { text: "Frame of the autonomous UAV, and Anvil III.", slug: UAV },
        site: "https://www.autodesk.com/products/fusion-360/overview", logo: logo("fusion.png", 36, 36),
        does: "The frame of the autonomous UAV.", hint: "Drag to turn it.",
        still: still("fusion", "3D model of the drone frame"),
      },
      {
        id: "autocad", name: "AutoCAD", use: "Dimensioned 2D drawings.",
        what: "2D and 3D drafting software by Autodesk.",
        site: "https://www.autodesk.com/products/autocad/overview", logo: logo("autocad.svg", 32, 32),
        does: "The autonomous UAV frame, dimensioned.", hint: "Drag a motor. The dimensions follow.",
        still: still("autocad", "Top view of the drone frame with its dimensions"),
      },
      {
        id: "bambu", name: "Bambu Lab", use: "3D printing of parts and prototypes.",
        what: "3D printers and the software that prepares each print.",
        site: "https://bambulab.com", logo: logo("bambu.svg", 88, 26),
        does: "The frame, layer by layer.", hint: "Move the layer slider.",
        still: still("bambu", "The drone frame cut at one of its print layers"),
      },
    ],
  },
  {
    title: "Control",
    tools: [
      {
        id: "matlab", name: "MATLAB", use: "Controller design and simulation.",
        what: "Numerical computing software by MathWorks, with Simulink for block models.",
        where: { text: "Computer control coursework, University of Málaga." },
        site: "https://www.mathworks.com/products/matlab.html", logo: logo("matlab.png", 40, 40),
        does: "A 0.97 kg drone climbing one metre.", hint: "Tune the three gains.",
        still: still("matlab", "Height of a simulated drone settling at one metre"),
      },
      {
        id: "betaflight", name: "Betaflight", use: "Setup and tuning of FPV drones.",
        what: "Open source flight controller firmware for FPV drones.",
        site: "https://betaflight.com", logo: logo("betaflight.svg", 40, 32),
        does: "How the sticks become motor commands.", hint: "Move the sticks.",
        still: still("betaflight", "Drone in 3D with an arrow over each motor"),
      },
      {
        id: "cpp", name: "C++", use: "Embedded and real-time code.",
        what: "Compiled programming language.",
        site: "https://isocpp.org", logo: logo("cpp.svg", 28, 32),
        does: "Gyro and accelerometer combined into one angle.", hint: "Move up and down to tilt the drone.",
        still: still("cpp", "Plot of a filtered angle over noisy sensor readings"),
      },
    ],
  },
  {
    title: "Flight",
    tools: [
      {
        id: "px4", name: "PX4", use: "Autopilot of the autonomous UAV.",
        what: "Open source flight stack for drones.",
        where: { text: "It stabilises the autonomous UAV and its digital twin.", slug: UAV },
        site: "https://px4.io", logo: logo("px4.png", 59, 28),
        does: "A setpoint, within the limits of the autonomous UAV.", hint: "Tap a point to send the drone.",
        still: still("px4", "Top view of a drone flying to a setpoint"),
      },
      {
        id: "ardupilot", name: "ArduPilot", use: "Waypoint missions.",
        what: "Open source autopilot for drones, planes, boats and rovers.",
        site: "https://ardupilot.org", logo: logo("ardupilot.jpg", 101, 15),
        does: "A mission made of waypoints.", hint: "Tap to add a waypoint.",
        still: still("ardupilot", "Top view of a drone following numbered waypoints"),
      },
      {
        id: "mavlink", name: "MAVLink", use: "Messages between drone and ground.",
        what: "Lightweight messaging protocol for drones.",
        where: { text: "It carries the commands of the autonomous UAV’s flight scripts.", slug: UAV },
        site: "https://mavlink.io", logo: logo("mavlink.png", 94, 18),
        does: "The messages between ground and drone.", hint: "Arm it, then take off.",
        still: still("mavlink", "List of messages from arming to landing"),
      },
      {
        id: "python", name: "Python", use: "Flight scripts and log analysis.",
        what: "General purpose programming language.",
        where: { text: "Missions, plots and mass model of the autonomous UAV, with MAVSDK.", slug: UAV },
        site: "https://www.python.org", logo: logo("python.svg", 28, 34),
        does: "The mission script of the autonomous UAV.", hint: "Change the arguments.",
        still: still("python", "Planned path of the four-part mission"),
      },
      {
        id: "qgroundcontrol", name: "QGroundControl", use: "Ground station for missions.",
        what: "Open source ground control station for MAVLink drones.",
        where: { text: "Ground station of the autonomous UAV and its digital twin.", slug: UAV },
        site: "https://qgroundcontrol.com", logo: logo("qgc.png", 91, 13, true),
      },
    ],
  },
  {
    title: "Simulation",
    tools: [
      {
        id: "gazebo", name: "Gazebo", use: "Digital twin and test flights.",
        what: "Open source robotics simulator.",
        where: { text: "The digital twin of the autonomous UAV.", slug: UAV },
        site: "https://gazebosim.org", logo: logo("gazebo.svg", 100, 26),
        does: "Real flight, solid. Its digital twin, dotted.", hint: "Drag to look around.",
        still: still("gazebo", "Path of the real flight next to its digital twin"),
      },
      {
        id: "ros2", name: "ROS 2", use: "Communication between robot modules.",
        what: "Open source middleware and tools for robots.",
        site: "https://www.ros.org", logo: logo("ros.svg", 88, 23),
        does: "A LiDAR scan of a small room.", hint: "Move the drone around the room.",
        still: still("ros2", "LiDAR rays from a drone to the walls of a room"),
      },
    ],
  },
  {
    title: "Hardware",
    tools: [
      {
        id: "arduino", name: "Arduino", use: "Quick electronics prototypes.",
        what: "Open source microcontroller boards and their software.",
        where: { text: "Personal prototypes, not published here." },
        site: "https://www.arduino.cc", logo: logo("arduino.svg", 46, 22),
        does: "A servo and its control pulse.", hint: "Set the angle.",
        still: still("arduino", "A servo at 60 degrees next to its control pulse"),
      },
      {
        id: "robotstudio", name: "RobotStudio", use: "Industrial robot programming.",
        what: "Offline programming and simulation of ABB robots.",
        site: "https://new.abb.com/products/robotics/software-and-digital/robotstudio", logo: logo("robotstudio.svg", 34, 34),
        does: "A two-joint arm with inverse kinematics.", hint: "Drag the tool.",
        still: still("robotstudio", "Two-joint robot arm reaching for a point"),
      },
      {
        id: "xilinx", name: "Xilinx", use: "Digital logic on FPGA.",
        what: "FPGA chips, now part of AMD, and their design software.",
        where: { text: "Digital electronics coursework, University of Málaga." },
        site: "https://www.amd.com/en/products/software/adaptive-socs-and-fpgas/vivado.html", logo: logo("amd.png", 92, 22),
        does: "A one-bit adder, in gates.", hint: "Tap the inputs.",
        still: still("xilinx", "Logic gates of a one-bit adder"),
      },
    ],
  },
];
export const TOOLS = GROUPS.flatMap((g) => g.tools);
