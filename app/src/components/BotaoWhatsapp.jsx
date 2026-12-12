import MessageCircle from "icon:message-circle";
import { WHATSAPP_LINK, WHATSAPP_TEXTO } from "../lib/contato";

export default function BotaoWhatsapp({ className = "btn btn-light", rotulo = "Chamar no WhatsApp" }) {
  return (
    <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className={className}>
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span>
        {rotulo} <span className="font-mono">{WHATSAPP_TEXTO}</span>
        <span className="sr-only"> (abre em outra aba)</span>
      </span>
    </a>
  );
}
