import { PhishingEmail } from "../types";
import EmailGameSimulation from "./EmailGameSimulation";
import WebsiteGameSimulation from "./WebsiteGameSimulation";
import SocialEngineeringSimulation from "./SocialEngineeringSimulation";
import AttachmentSimulation from "./AttachmentSimulation";

interface PhishingGameSimulationProps {
  item: PhishingEmail;
  level: number;
  itemIndex: number;
  totalItems: number;
  score: number;
  onSelect: (isPhishing: boolean) => void;
  timeLimit?: number;
}

export default function PhishingGameSimulation({
  item,
  level,
  itemIndex,
  totalItems,
  score,
  onSelect,
  timeLimit
}: PhishingGameSimulationProps) {
  // Render appropriate component based on category
  switch (item.category) {
    case "email":
      return (
        <EmailGameSimulation
          email={item}
          level={level}
          emailIndex={itemIndex}
          totalEmails={totalItems}
          score={score}
          onSelect={onSelect}
          timeLimit={timeLimit}
        />
      );
    
    case "website":
      return (
        <WebsiteGameSimulation
          website={item}
          level={level}
          websiteIndex={itemIndex}
          totalWebsites={totalItems}
          score={score}
          onSelect={onSelect}
          timeLimit={timeLimit}
        />
      );
    
    case "social-engineering":
      return (
        <SocialEngineeringSimulation
          scenario={item}
          level={level}
          scenarioIndex={itemIndex}
          totalScenarios={totalItems}
          score={score}
          onSelect={onSelect}
          timeLimit={timeLimit}
        />
      );
    
    case "attachment":
      return (
        <AttachmentSimulation
          attachment={item}
          level={level}
          attachmentIndex={itemIndex}
          totalAttachments={totalItems}
          score={score}
          onSelect={onSelect}
          timeLimit={timeLimit}
        />
      );
    
    default:
      // Fallback to email simulation
      return (
        <EmailGameSimulation
          email={item}
          level={level}
          emailIndex={itemIndex}
          totalEmails={totalItems}
          score={score}
          onSelect={onSelect}
          timeLimit={timeLimit}
        />
      );
  }
}

