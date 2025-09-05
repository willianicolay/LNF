import React, { useMemo, useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Copy, Printer, Plus, Trash2 } from "lucide-react";

// --- Catálogo base (puedes editar precios y agregar ítems) ---
const CATALOG = [
  {
    category: "DJ / Música",
    items: [
      { id: "dj_basico", name: "DJ Básico (3 h)", price: 200000 },
      { id: "dj_full", name: "DJ Full (5 h)", price: 250000 },
      { id: "banda_en_vivo", name: "Banda en Vivo (set 60 min)", price: 900000 },
      { id: "cantante_solista", name: "Cantante Solista (45 min)", price: 500000 },
    ],
  },
  {
    category: "Sonido",
    items: [
      { id: "parlantes_12", name: "Par de Parlantes 12\" + Tripodes", price: 300000 },
      { id: "parlantes_15", name: "Par de Parlantes 15\" + Tripodes", price: 350000 },
      { id: "subwoofer", name: "Subwoofer 18\" (unidad)", price: 250000 },
      { id: "consola_12", name: "Consola 12 canales", price: 200000 },
      { id: "microfono_inalambrico", name: "Micrófono inalámbrico (unidad)", price: 150000 },
      { id: "microfono_cable", name: "Micrófono con cable (unidad)", price: 100000 },
    ],
  },
  {
    category: "Luces / Escena",
    items: [
      { id: "luces multicolor", name: "AmericanDJ Dual Gem", price: 200000 },
      { id: "barras_led", name: "Barras LED (x2)", price: 100000 },
      { id: "laser-azul", name: "Láser Animado Blue", price: 100000 },
      { id: "humo", name: "Máquina de Humo", price: 50000 },
      { id: "truss", name: "Estructura Truss (3m)", price: 150000 },
    ],
  },
  {
    category: "Filmación / Foto",
    items: [
      { id: "camara_4k", name: "Cámara Video 4K + Operador (3 h)", price: 500000 },
      { id: "camaras_multi", name: "Cobertura Multicámara (3 h)", price: 500000 },
      { id: "fotografo", name: "Fotógrafo (3 h)", price: 350000 },
      { id: "edicion_highlight", name: "Edición Video Highlight", price: 380000 },
    ],
  },
  {
    category: "Extras / Logística",
    items: [
      { id: "transporte_urbano", name: "Transporte Urbano (Bogotá)", price: 100000 },
      { id: "tecnico_sonido", name: "Técnico de Sonido (jornada)", price: 250000 },
      { id: "montaje_express", name: "Montaje Express (<2 h)", price: 50000 },
    ],
  },
];

const IVA_PCT_DEFAULT = 19; // IVA Colombia 2025

const currency = (n) =>
  n.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

const brand = {
  name: "LE NICK FACTORY",
  tagline: "Producción Musical & Entretenimiento",
  email: "lenickfactory@gmail.com",
  phone: "+57 320 339 3056",
  address: "KR 69 BIS # 3 - 24, Bogotá",
  website: "",
  nit: "NIT / CC: 1.010.063.174",
};

// --- Hook LocalStorage ---
function useLocalStorage(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);
  return [state, setState];
}

// --- Condiciones como componente aparte ---
function Condiciones() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-6 text-xs text-neutral-600 leading-relaxed">
      <button
        onClick={() => setOpen(!open)}
        className="font-semibold mb-2 text-sm flex items-center gap-1 text-blue-600 hover:underline"
      >
        {open ? "▲ Ocultar condiciones" : "▼ Ver condiciones"}
      </button>

      {open && (
        <div className="border border-neutral-300 rounded-xl p-3 bg-neutral-50 shadow-sm">
          <div className="font-semibold mb-2">Condiciones</div>
          <ul className="list-disc pl-4 space-y-1">
            <li>Validez de la oferta: 7 días calendario.</li>
            <li>
              Reserva con anticipo del 30% y saldo 70% al terminar el montaje o
              según acuerdo.
            </li>
            <li>
              Precios aplican dentro de Bogotá. Fuera de la ciudad: viáticos y
              transporte adicionales.
            </li>
            <li>
              Horarios estándar: 3 a 5 horas por servicio (ver detalle). Horas
              extra se cotizan aparte.
            </li>
            <li>
              En caso de cancelación con menos de 72 h, el anticipo no es
              reembolsable.
            </li>
          </ul>

          <div className="font-semibold mt-3 mb-2">Cláusulas adicionales</div>
          <ol className="list-decimal pl-4 space-y-1">
            <li>
              <strong>Responsabilidad del Contratante:</strong> El contratante
              debe garantizar condiciones adecuadas de seguridad, espacio,
              energía eléctrica y accesos necesarios. El contratista no se hace
              responsable por fallas externas.
            </li>
            <li>
              <strong>Cuidado y custodia de equipos:</strong> El contratante es
              responsable por daños, pérdidas o hurtos de equipos durante el
              evento, salvo fallas técnicas propias.
            </li>
            <li>
              <strong>Reprogramación y fuerza mayor:</strong> En caso de fuerza
              mayor, se podrá reprogramar la fecha de común acuerdo. Si no es
              posible, aplican políticas de devolución.
            </li>
            <li>
              <strong>Cancelaciones:</strong> Con menos de 72 h no hay
              reembolso. Con mayor anticipación se devuelve el 50% del anticipo.
            </li>
            <li>
              <strong>Derechos de imagen:</strong> El contratista podrá registrar
              fotos o videos para promoción, salvo oposición escrita del
              contratante.
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}

// --- Componente principal ---
export default function App() {
  const [client, setClient] = useLocalStorage("lnf_client", {
    nombre: "",
    cedula: "",
    ciudad: "Bogotá",
    fecha: "",
    direccionEvento: "",
    observaciones: "",
  });
  const [items, setItems] = useLocalStorage("lnf_items", []);
  const [ivaEnabled, setIvaEnabled] = useLocalStorage("lnf_iva_enabled", true);
  const [ivaPct, setIvaPct] = useLocalStorage("lnf_iva_pct", IVA_PCT_DEFAULT);
  const [descuentoPct, setDescuentoPct] = useLocalStorage("lnf_descuento", 0);
  const printRef = useRef(null);

  const totals = useMemo(() => {
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
    const descuento = Math.round(
      (subtotal * (Number(descuentoPct) || 0)) / 100
    );
    const base = Math.max(subtotal - descuento, 0);
    const iva = ivaEnabled
      ? Math.round((base * (Number(ivaPct) || 0)) / 100)
      : 0;
    const total = base + iva;
    return { subtotal, descuento, iva, total };
  }, [items, ivaEnabled, ivaPct, descuentoPct]);

  const addItem = (entry) => {
    setItems((curr) => {
      const found = curr.find((i) => i.id === entry.id);
      if (found) {
        return curr.map((i) =>
          i.id === entry.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...curr, { ...entry, qty: 1 }];
    });
  };

  const removeItem = (id) => setItems((curr) => curr.filter((i) => i.id !== id));

  const copyQuote = async () => {
    const payload = {
      brand,
      client,
      items,
      totals,
      fechaGeneracion: new Date().toISOString(),
    };
    const txt = JSON.stringify(payload, null, 2);
    try {
      await navigator.clipboard.writeText(txt);
      alert("Cotización copiada al portapapeles en formato JSON.");
    } catch {
      alert("No se pudo copiar. Intenta en un navegador compatible.");
    }
  };

  const printPDF = () => {
    const originalTitle = document.title;
    document.title = `Cotización - ${client?.nombre || "Cliente"}`;
    window.print();
    document.title = originalTitle;
  };


  return (
    <TooltipProvider>
      <div className="min-h-screen w-full bg-gradient-to-b from-neutral-50 to-white text-neutral-900">
        {/* Top Bar */}
        <div className="sticky top-0 z-40 backdrop-blur bg-white/70 border-b">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-xl font-extrabold tracking-tight">{brand.name}</div>
              <div className="text-xs uppercase tracking-widest text-neutral-500">{brand.tagline}</div>
            </div>
            <div className="hidden md:flex items-center gap-3 text-sm text-neutral-600">
              <span>📍 {brand.address}</span>
              <span>📞 {brand.phone}</span>
              <span>✉️ {brand.email}</span>
            </div>
          </div>
        </div>

        <main className="max-w-6xl mx-auto px-4 py-6 grid md:grid-cols-2 gap-6">
          {/* Columna izquierda: formulario */}
          <motion.div layout className="space-y-6">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Datos del Cliente / Evento</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Nombre del Cliente</Label>
                  <Input value={client.nombre} onChange={(e)=>setClient({...client, nombre:e.target.value})} placeholder="Nombre y Apellidos"/>
                </div>
                <div>
                  <Label>Cédula / NIT</Label>
                  <Input value={client.cedula} onChange={(e)=>setClient({...client, cedula:e.target.value})} placeholder="CC o NIT"/>
                </div>
                <div>
                  <Label>Ciudad</Label>
                  <Input value={client.ciudad} onChange={(e)=>setClient({...client, ciudad:e.target.value})} placeholder="Ciudad"/>
                </div>
                <div>
                  <Label>Fecha del Evento</Label>
                  <Input type="date" value={client.fecha} onChange={(e)=>setClient({...client, fecha:e.target.value})}/>
                </div>
                <div className="md:col-span-2">
                  <Label>Dirección del Evento</Label>
                  <Input value={client.direccionEvento} onChange={(e)=>setClient({...client, direccionEvento:e.target.value})} placeholder="Calle, barrio, referencia"/>
                </div>
                <div className="md:col-span-2">
                  <Label>Observaciones</Label>
                  <Textarea rows={3} value={client.observaciones} onChange={(e)=>setClient({...client, observaciones:e.target.value})} placeholder="Timing, rider, condiciones especiales, método de pago…"/>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>Selecciona Equipos y Servicios</CardTitle>
                <Badge variant="secondary" className="text-xs">Precios base por evento</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                {CATALOG.map((block) => (
                  <div key={block.category} className="border rounded-2xl p-3 md:p-4">
                    <div className="font-semibold mb-2">{block.category}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {block.items.map((it) => (
                        <motion.div
                          key={it.id}
                          whileHover={{ scale: 1.01 }}
                          className="flex items-center justify-between rounded-xl border p-3"
                        >
                          <div>
                            <div className="font-medium leading-tight">{it.name}</div>
                            <div className="text-sm text-neutral-500">{currency(it.price)}</div>
                          </div>
                          <Button size="sm" onClick={() => addItem(it)}>
                            <Plus className="w-4 h-4 mr-1"/> Agregar
                          </Button>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* Columna derecha: carrito y resumen */}
          <motion.div layout className="space-y-6">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Detalle de la Cotización</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {items.length === 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm text-neutral-500"
                    >
                      Aún no has agregado elementos. Selecciona equipos/servicios a la izquierda.
                    </motion.div>
                  )}

                  {items.map((it) => (
                    <motion.div
                      key={it.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="grid grid-cols-12 gap-2 items-center border rounded-xl p-3"
                    >
                      <div className="col-span-7">
                        <div className="font-medium leading-tight">{it.name}</div>
                        <div className="text-xs text-neutral-500">{currency(it.price)} c/u</div>
                      </div>
                      <div className="col-span-3 flex items-center gap-2">
                        <Label className="text-xs">Cant.</Label>
                        <Input
                          type="number"
                          min={1}
                          value={it.qty}
                          onChange={(e)=> {
                            const qty = Math.max(1, Number(e.target.value||1));
                            setItems((curr)=> curr.map((x)=> x.id===it.id?{...x, qty}:x));
                          }}
                        />
                      </div>
                      <div className="col-span-2 text-right font-semibold">{currency(it.qty * it.price)}</div>
                      <div className="col-span-12 flex justify-end">
                        <Button variant="ghost" size="sm" onClick={()=>removeItem(it.id)} className="text-red-600 hover:text-red-700">
                          <Trash2 className="w-4 h-4 mr-1"/> Quitar
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="flex items-center gap-3">
                    <Switch checked={ivaEnabled} onCheckedChange={setIvaEnabled} id="iva"/>
                    <Label htmlFor="iva">Aplicar IVA</Label>
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    <Label className="text-sm">IVA (%)</Label>
                    <Input className="w-24" type="number" value={ivaPct} onChange={(e)=>setIvaPct(Number(e.target.value||0))}/>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label className="text-sm">Descuento (%)</Label>
                    <Input className="w-28" type="number" value={descuentoPct} onChange={(e)=>setDescuentoPct(Number(e.target.value||0))}/>
                  </div>
                </div>

                <div className="border rounded-2xl p-3 bg-neutral-50">
                  <div className="flex justify-between text-sm mb-1"><span>Subtotal</span><span>{currency(totals.subtotal)}</span></div>
                  <div className="flex justify-between text-sm mb-1"><span>Descuento</span><span>-{currency(totals.descuento)}</span></div>
                  <div className="flex justify-between text-sm mb-1"><span>IVA</span><span>{currency(totals.iva)}</span></div>
                  <div className="flex justify-between text-base font-bold pt-1 border-t mt-2"><span>Total</span><span>{currency(totals.total)}</span></div>
                </div>

                <div className="flex gap-2 justify-end">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" onClick={copyQuote}><Copy className="w-4 h-4 mr-1"/> Copiar JSON</Button>
                    </TooltipTrigger>
                    <TooltipContent>Comparte esta cotización por chat o correo</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button onClick={printPDF}><Printer className="w-4 h-4 mr-1"/> Imprimir / PDF</Button>
                    </TooltipTrigger>
                    <TooltipContent>Usa el diálogo del navegador para guardar como PDF</TooltipContent>
                  </Tooltip>
                </div>
              </CardContent>
            </Card>

            
            {/* Vista previa imprimible */}
            <Card ref={printRef} className="shadow-sm print:shadow-none print:border-0">
              <CardHeader>
                <CardTitle>Vista previa (formato para enviar/firmar)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-2xl border p-6 bg-white print:p-0">
                  <div className="flex justify-between items-center border-b pb-3">
                    <div>
                      <div className="font-extrabold text-xl tracking-tight">{brand.name}</div>
                      <div className="text-xs uppercase tracking-widest text-neutral-500">{brand.tagline}</div>
                    </div>
                    <div className="text-right text-xs text-neutral-600">
                      <div>{brand.nit}</div>
                      <div>{brand.email}</div>
                      <div>{brand.phone}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 text-sm">
                    <div className="space-y-1">
                      <div className="font-semibold">Cliente</div>
                      <div><span className="text-neutral-500">Nombre:</span> {client.nombre || "—"}</div>
                      <div><span className="text-neutral-500">Cédula/NIT:</span> {client.cedula || "—"}</div>
                      <div><span className="text-neutral-500">Ciudad:</span> {client.ciudad || "—"}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="font-semibold">Evento</div>
                      <div><span className="text-neutral-500">Fecha:</span> {client.fecha ? format(new Date(client.fecha), "dd/MM/yyyy") : "—"}</div>
                      <div><span className="text-neutral-500">Dirección:</span> {client.direccionEvento || "—"}</div>
                      <div><span className="text-neutral-500">Creado:</span> {format(new Date(), "dd/MM/yyyy HH:mm")}</div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="bg-neutral-50">
                          <th className="text-left p-2 border">Descripción</th>
                          <th className="text-center p-2 border">Cant.</th>
                          <th className="text-right p-2 border">Vlr Unitario</th>
                          <th className="text-right p-2 border">Importe</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((it)=> (
                          <tr key={it.id}>
                            <td className="p-2 border">{it.name}</td>
                            <td className="p-2 border text-center">{it.qty}</td>
                            <td className="p-2 border text-right">{currency(it.price)}</td>
                            <td className="p-2 border text-right">{currency(it.price * it.qty)}</td>
                          </tr>
                        ))}
                        {items.length === 0 && (
                          <tr>
                            <td colSpan={4} className="p-4 text-center text-neutral-500">Sin ítems</td>
                          </tr>
                        )}
                      </tbody>
                    </table>

                    <div className="mt-3 flex flex-col items-end gap-1 text-sm">
                      <div className="flex justify-between w-full md:w-1/2"><span>Subtotal</span><span>{currency(totals.subtotal)}</span></div>
                      <div className="flex justify-between w-full md:w-1/2"><span>Descuento</span><span>-{currency(totals.descuento)}</span></div>
                      {ivaEnabled && (
                        <div className="flex justify-between w-full md:w-1/2"><span>IVA ({ivaPct}%)</span><span>{currency(totals.iva)}</span></div>
                      )}
                      <div className="flex justify-between w-full md:w-1/2 font-bold text-base border-t pt-1"><span>Total</span><span>{currency(totals.total)}</span></div>
                    </div>

                      <div className="mt-6 text-xs text-neutral-600 leading-relaxed">
                       <Condiciones /> </div>


                    <div className="mt-8 grid grid-cols-2 gap-8 text-sm">
                      <div>
                        <div className="h-12 border-b"></div>
                        <div className="mt-2">Firma Cliente</div>
                      </div>
                      <div>
                        <div className="h-12 border-b"></div>
                        <div className="mt-2">{brand.name}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </main>

        <footer className="max-w-6xl mx-auto px-4 pb-10 pt-2 text-xs text-neutral-500 text-center">
          © {new Date().getFullYear()} {brand.name}. {brand.tagline}.
        </footer>

        <style>{`
          @media print {
            body { background: white; }
            header, .sticky, .print\:hidden { display: none !important; }
            .print\:shadow-none { box-shadow: none !important; }
            .print\:border-0 { border: 0 !important; }
          }
        `}</style>
      </div>
    </TooltipProvider>
  );
}
