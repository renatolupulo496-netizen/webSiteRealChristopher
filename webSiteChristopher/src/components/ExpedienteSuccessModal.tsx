import React from 'react';
import { CheckCircle2, ShieldCheck, Printer, Send, ExternalLink, X, FileText } from 'lucide-react';
import { ExpedienteData } from '../types';

interface SuccessModalProps {
  expediente: ExpedienteData;
  onClose: () => void;
  onGoToTracking: (codigo: string) => void;
}

export const ExpedienteSuccessModal: React.FC<SuccessModalProps> = ({
  expediente,
  onClose,
  onGoToTracking,
}) => {
  const docsUploadedCount = Object.keys(expediente.documentosCargados).length;

  const whatsappMessage = encodeURIComponent(
    `*NUEVO EXPEDIENTE DE HABILITACIÓN SANITARIA - APROBACIÓN 360°*\n` +
      `------------------------------------\n` +
      `*Código de Expediente:* ${expediente.codigoExpediente}\n` +
      `*RUC:* ${expediente.ruc}\n` +
      `*Establecimiento:* ${expediente.razonSocial}\n` +
      `*Tipología:* ${expediente.tipologia.toUpperCase()}\n` +
      `*Trámite:* ${expediente.tipoTramite.toUpperCase()}\n` +
      `*Ciudad:* ${expediente.canton}, ${expediente.provincia}\n` +
      `*Contacto:* ${expediente.representanteLegal} (${expediente.telefono})\n` +
      `*Documentos Adjuntados:* ${docsUploadedCount}\n` +
      `------------------------------------\n` +
      `Estimado Director Técnico, he registrado mi expediente en la plataforma web y requiero asignación de perito para inicio inmediato.`
  );

  const whatsappUrl = `https://wa.me/593999999999?text=${whatsappMessage}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="glass-card w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 sm:p-9 border border-emerald-500/40 relative shadow-[0_0_50px_rgba(16,185,129,0.25)]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Certificate Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 mx-auto mb-4 shadow-[0_0_30px_rgba(16,185,129,0.35)]">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider mb-2 inline-block">
            Expediente Radicado Exitosamente
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Comprobante de Ingreso Técnico
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Se ha creado la bóveda digital y asignado folio único de seguimiento regulatorio.
          </p>
        </div>

        {/* Voucher Box */}
        <div className="p-5 rounded-2xl bg-black/60 border border-white/10 space-y-4 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-3 border-b border-white/10 gap-2">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                Número de Expediente
              </span>
              <p className="text-xl font-mono font-bold text-cyan-400">
                {expediente.codigoExpediente}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
              <ShieldCheck className="w-4 h-4" />
              <span>Bóveda Activa & Cifrada</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 font-mono">Establecimiento:</span>
              <p className="font-semibold text-white">{expediente.razonSocial}</p>
            </div>
            <div>
              <span className="text-slate-500 font-mono">RUC:</span>
              <p className="font-semibold text-white">{expediente.ruc}</p>
            </div>
            <div>
              <span className="text-slate-500 font-mono">Representante Legal:</span>
              <p className="font-semibold text-white">{expediente.representanteLegal}</p>
            </div>
            <div>
              <span className="text-slate-500 font-mono">Tipología Sanitaria:</span>
              <p className="font-semibold text-cyan-300 capitalize">{expediente.tipologia.replace('_', ' ')}</p>
            </div>
            <div>
              <span className="text-slate-500 font-mono">Trámite:</span>
              <p className="font-semibold text-white uppercase">{expediente.tipoTramite}</p>
            </div>
            <div>
              <span className="text-slate-500 font-mono">Documentos Cargados:</span>
              <p className="font-semibold text-emerald-400">{docsUploadedCount} archivos en bóveda</p>
            </div>
          </div>
        </div>

        {/* Technical Guidance */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-cyan-500/20 mb-6 text-xs text-slate-300 space-y-2">
          <p className="font-bold text-cyan-300 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-cyan-400" />
            Siguientes Pasos Operativos:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-400">
            <li>Un ingeniero sanitario revisará la adecuación de planos y cartera de servicios en un lapso de 24 horas.</li>
            <li>Se validará el acceso seguro a los portales ACESS, SRI y Bomberos para cargar la solicitud telemática.</li>
            <li>Recibirás por WhatsApp y correo la orden de pago oficial de las tasas gubernamentales.</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-3 px-4 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 flex items-center justify-center gap-2 hover:opacity-95 shadow-[0_0_20px_rgba(16,185,129,0.35)]"
          >
            <Send className="w-4 h-4" />
            <span>Enviar a Director Técnico (WhatsApp)</span>
          </a>

          <button
            onClick={() => {
              onClose();
              onGoToTracking(expediente.codigoExpediente);
            }}
            className="py-3 px-5 rounded-xl font-mono text-xs uppercase tracking-wider glass-card text-white hover:border-cyan-400 flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-4 h-4 text-cyan-400" />
            <span>Rastrear en Tiempo Real</span>
          </button>

          <button
            onClick={handlePrint}
            className="py-3 px-4 rounded-xl font-mono text-xs uppercase tracking-wider bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center gap-2"
            title="Imprimir comprobante"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
