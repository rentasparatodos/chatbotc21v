import { z } from 'zod';

const FaqSchema = z.object({
  pregunta: z.string(),
  respuesta: z.string(),
});

const InformacionSchema = z.object({
  identidadYFundacion: z.object({
    nombre: z.string(),
    razonSocialRIF: z.string(),
    estatus: z.string(),
    tipoDeEmpresa: z.string(),
    fundacionGlobal: z.string(),
    llegadaAVenezuela: z.string(),
  }),
  trayectoriaYAlcance: z.object({
    anosEnVenezuela: z.string(),
    alcanceNacional: z.object({
      franquicias: z.string(),
      oficinas: z.string(),
    }),
    logrosDestacados: z.object({
      profesionalesFormados: z.string(),
      operacionesRealizadas: z.string(),
      reconocimientoDeMarca: z.string(),
    }),
    sedePrincipal: z.object({
      nombre: z.string(),
      ubicacion: z.string(),
      otorgamientoLicencia: z.string(),
    }),
  }),
  liderazgoEjecutivo: z.object({
    presidenteSocioFundador: z.object({
      nombre: z.string(),
      descripcion: z.string(),
    }),
    directorRegional: z.object({
      nombre: z.string(),
      descripcion: z.string(),
    }),
  }),
  modeloDeNegocio: z.object({
    mision: z.string(),
    vision: z.string(),
    valores: z.array(z.string()),
    servicios: z.array(z.string()),
  }),
  desarrolloProfesional: z.object({
    oportunidades: z.string(),
    programasDeCapacitacion: z.array(z.string()),
    eventosCorporativos: z.array(z.string()),
  }),
});

export const KnowledgeBaseSchema = z.object({
  knowledgeBase: z.object({
    informacion: InformacionSchema,
    faqs: z.array(FaqSchema),
  }),
});

export type KnowledgeBase = z.infer<typeof KnowledgeBaseSchema>;
