import { useLocation, useNavigate } from "react-router-dom";
import { Bot, ExternalLink, SearchCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SearchResult } from "@/lib/api";

interface Props {
  result: SearchResult;
}

export function SearchResultCard({ result }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const backState = {
    backTo: `${location.pathname}${location.search}`,
    backLabel: "Back to Search",
  };

  const handleClick = () => {
    if (result.type === "note") {
      navigate(`/notes/${encodeURIComponent(result.id)}`, { state: backState });
    } else if (result.type === "wiki") {
      navigate(`/wiki/${encodeURIComponent(result.id)}`, { state: backState });
    } else if (result.type === "memory") {
      navigate(`/memory?node=${encodeURIComponent(result.id)}`);
    } else {
      navigate(`/sources/${encodeURIComponent(result.id)}`, { state: backState });
    }
  };

  const resultType = result.type.replace("_", " ");
  const preview = result.abstract || result.content_preview;
  const matchReason = result.match_reason || buildMatchReason(result);
  const confidence = result.score >= 0.75 ? "Strong match" : result.score >= 0.45 ? "Likely match" : "Possible match";

  const askAgent = (event: React.MouseEvent) => {
    event.stopPropagation();
    navigate("/chat", {
      state: {
        objectRef: { object_type: result.type, object_id: result.id, title: result.title },
        workflowId: result.type === "source" ? "summarize-source" : "research-topic",
        promptSeed: `Use this ${resultType} search result to answer my question or connect it to my knowledge base.\n\nTitle: ${result.title}\nID: ${result.id}\nMatch reason: ${matchReason}`,
      },
    });
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleClick();
        }
      }}
      className="w-full cursor-pointer rounded-lg border border-border bg-card p-4 text-left transition-colors hover:border-primary/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant={result.type === "note" || result.type === "wiki" ? "note" : result.type === "memory" ? "default" : "source"}>
              {resultType}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {confidence}
            </span>
          </div>
          <h3 className="font-medium text-sm truncate">{result.title}</h3>
          {preview && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{preview}</p>
          )}
          <div className="mt-3 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
            <div className="mb-1 flex items-center gap-1 font-medium text-foreground">
              <SearchCheck className="h-3.5 w-3.5" /> Why this matched
            </div>
            <p>{matchReason}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={(event) => { event.stopPropagation(); handleClick(); }}>
              <ExternalLink className="h-3.5 w-3.5" /> Open
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={askAgent}>
              <Bot className="h-3.5 w-3.5" /> Ask Agent
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function buildMatchReason(result: SearchResult) {
  if (result.highlights && result.highlights.length > 0) {
    return `Matched highlighted text: ${result.highlights[0]}`;
  }
  if (result.abstract) {
    return "Matched this item summary and metadata for your query.";
  }
  if (result.content_preview) {
    return "Matched content from this item's preview text.";
  }
  if (result.score >= 0.75) {
    return "Strong semantic similarity to your query.";
  }
  if (result.score >= 0.45) {
    return "Likely semantic or keyword match for your query.";
  }
  return "Possible match from the knowledge index; open it to inspect the evidence.";
}
