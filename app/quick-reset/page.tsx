import type { Metadata } from "next";
import { FocusStudio } from "../focus-studio";
export const metadata:Metadata={title:"Quick Workday Reset | Unstuck",description:"Take a short pause with a guided workday reset. Explore a gentle activity to regroup and return to your next task."};
export default function Page(){return <FocusStudio resetMode/>;}
