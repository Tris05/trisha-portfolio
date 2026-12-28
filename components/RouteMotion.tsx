"use client";
import { PropsWithChildren } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
export default function RouteMotion({children}:PropsWithChildren){
  const pathname=usePathname();const reduce=useReducedMotion();
  return <AnimatePresence mode="wait" initial={false}><motion.div key={pathname} initial={reduce?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={reduce?{opacity:1}:{opacity:0,y:-10}} transition={{duration:reduce?0:.42,ease:[.22,.68,0,1]}}>{children}</motion.div></AnimatePresence>;
}
