import type { Metadata } from "next";
import { CheckInScreen } from "./screen";
export const metadata:Metadata={title:"Workday Check-in | Unstuck",description:"Check in with how you feel at work and find a practical toolkit for your current situation with Unstuck’s guided recommendations."};
export default function Page(){return <CheckInScreen/>;}
