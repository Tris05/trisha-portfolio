export const pages = [
  { id:"about", n:"02", title:"About Me", path:"/about", intro:"The person behind the work." },
  { id:"experience", n:"03", title:"Experience", path:"/experience", intro:"Selected roles and practice." },
  { id:"projects", n:"04", title:"Projects", path:"/projects", intro:"Systems, tools and experiments." },
  { id:"research-publications", n:"05", title:"Research & Publications", path:"/research-publications", intro:"Questions explored through research." },
  { id:"hackathons-achievements", n:"06", title:"Hackathons & Achievements", path:"/hackathons-achievements", intro:"Challenges, recognition and learning." },
  { id:"certificates", n:"", title:"Certificates", path:"/certificates", intro:"A record of learning and credentials." },
  { id:"leadership-beyond", n:"07", title:"Leadership & Beyond", path:"/leadership-beyond", intro:"Community, creativity and life beyond code." },
];
export const initialItems: Record<string,string[]> = {
  about:["Background","Education","Academic Achievements","Technical Interests","Certifications"],
  experience:["Barclays","Tristone Strategic Partners","Maha Mumbai Metro","IDCLE"],
  projects:["EagleShield","FinWise","VentureVista","Legal Ally"],
  "research-publications":["HTTP Header Manipulation","Stock Market Manipulation Research"],
  "hackathons-achievements":["AIREA","HackForge","Smart India Hackathon","Academic Awards"],
  certificates:[],
  "leadership-beyond":["Rotaract","Student Council","Techfest","Dance","Sports","NSS"],
};
