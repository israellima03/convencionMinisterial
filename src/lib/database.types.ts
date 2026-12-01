export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      departamentos: {
        Row: {
          id: number
          nombre: string
        }
        Insert: {
          id?: never
          nombre: string
        }
        Update: {
          id?: never
          nombre?: string
        }
        Relationships: []
      }
      eventos: {
        Row: {
          expositorId: string
          fecha: string
          horaInicio: string
          id: string
          titulo: string
        }
        Insert: {
          expositorId: string
          fecha: string
          horaInicio: string
          id?: string
          titulo: string
        }
        Update: {
          expositorId?: string
          fecha?: string
          horaInicio?: string
          id?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_expositorId_fkey"
            columns: ["expositorId"]
            isOneToOne: false
            referencedRelation: "expositores"
            referencedColumns: ["id"]
          },
        ]
      }
      expositores: {
        Row: {
          apellido: string
          cargo: string
          createdAt: string
          fotoUrl: string | null
          id: string
          nombre: string
        }
        Insert: {
          apellido: string
          cargo: string
          createdAt?: string
          fotoUrl?: string | null
          id?: string
          nombre: string
        }
        Update: {
          apellido?: string
          cargo?: string
          createdAt?: string
          fotoUrl?: string | null
          id?: string
          nombre?: string
        }
        Relationships: []
      }
      informes: {
        Row: {
          createdAt: string
          encargadoApellido: string | null
          encargadoCargo: string
          encargadoId: string | null
          encargadoNombre: string | null
          fuente: Database["public"]["Enums"]["fuenteVideo"]
          id: string
          ministerio: string
          subidoPor: string | null
          titulo: string
          videoUrl: string | null
          youtubeUrl: string | null
        }
        Insert: {
          createdAt?: string
          encargadoApellido?: string | null
          encargadoCargo: string
          encargadoId?: string | null
          encargadoNombre?: string | null
          fuente: Database["public"]["Enums"]["fuenteVideo"]
          id?: string
          ministerio: string
          subidoPor?: string | null
          titulo: string
          videoUrl?: string | null
          youtubeUrl?: string | null
        }
        Update: {
          createdAt?: string
          encargadoApellido?: string | null
          encargadoCargo?: string
          encargadoId?: string | null
          encargadoNombre?: string | null
          fuente?: Database["public"]["Enums"]["fuenteVideo"]
          id?: string
          ministerio?: string
          subidoPor?: string | null
          titulo?: string
          videoUrl?: string | null
          youtubeUrl?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "informes_encargadoId_fkey"
            columns: ["encargadoId"]
            isOneToOne: false
            referencedRelation: "registrados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "informes_subidoPor_fkey"
            columns: ["subidoPor"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      materiales: {
        Row: {
          archivoUrl: string
          createdAt: string
          eventoId: string
          id: string
          nombre: string
          subidoPor: string | null
          tamanoBytes: number | null
          tipo: Database["public"]["Enums"]["tipoArchivo"]
        }
        Insert: {
          archivoUrl: string
          createdAt?: string
          eventoId: string
          id?: string
          nombre: string
          subidoPor?: string | null
          tamanoBytes?: number | null
          tipo: Database["public"]["Enums"]["tipoArchivo"]
        }
        Update: {
          archivoUrl?: string
          createdAt?: string
          eventoId?: string
          id?: string
          nombre?: string
          subidoPor?: string | null
          tamanoBytes?: number | null
          tipo?: Database["public"]["Enums"]["tipoArchivo"]
        }
        Relationships: [
          {
            foreignKeyName: "materiales_eventoId_fkey"
            columns: ["eventoId"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "materiales_subidoPor_fkey"
            columns: ["subidoPor"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      permisos: {
        Row: {
          codigo: string
          descripcion: string | null
          id: number
        }
        Insert: {
          codigo: string
          descripcion?: string | null
          id?: number
        }
        Update: {
          codigo?: string
          descripcion?: string | null
          id?: number
        }
        Relationships: []
      }
      registrados: {
        Row: {
          apellido: string
          asistencia: boolean | null
          cargo: Database["public"]["Enums"]["cargoRegistrado"]
          carnet: string | null
          credenciales: boolean
          denominativo: Database["public"]["Enums"]["denominativo"]
          departamentoId: number
          distrito: string | null
          fechaNacimiento: string | null
          fechaRegistro: string | null
          id: string
          iglesia: string | null
          nombre: string
          registradoPor: string | null
          telefono: string | null
        }
        Insert: {
          apellido: string
          asistencia?: boolean | null
          cargo?: Database["public"]["Enums"]["cargoRegistrado"]
          carnet?: string | null
          credenciales?: boolean
          denominativo: Database["public"]["Enums"]["denominativo"]
          departamentoId: number
          distrito?: string | null
          fechaNacimiento?: string | null
          fechaRegistro?: string | null
          id?: string
          iglesia?: string | null
          nombre: string
          registradoPor?: string | null
          telefono?: string | null
        }
        Update: {
          apellido?: string
          asistencia?: boolean | null
          cargo?: Database["public"]["Enums"]["cargoRegistrado"]
          carnet?: string | null
          credenciales?: boolean
          denominativo?: Database["public"]["Enums"]["denominativo"]
          departamentoId?: number
          distrito?: string | null
          fechaNacimiento?: string | null
          fechaRegistro?: string | null
          id?: string
          iglesia?: string | null
          nombre?: string
          registradoPor?: string | null
          telefono?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "registrados_departamentoId_fkey"
            columns: ["departamentoId"]
            isOneToOne: false
            referencedRelation: "departamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrados_registradoPor_fkey"
            columns: ["registradoPor"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          createdAt: string
          descripcion: string | null
          id: number
          nombre: string
        }
        Insert: {
          createdAt?: string
          descripcion?: string | null
          id?: number
          nombre: string
        }
        Update: {
          createdAt?: string
          descripcion?: string | null
          id?: number
          nombre?: string
        }
        Relationships: []
      }
      rolPermisos: {
        Row: {
          permisoId: number
          rolId: number
        }
        Insert: {
          permisoId: number
          rolId: number
        }
        Update: {
          permisoId?: number
          rolId?: number
        }
        Relationships: [
          {
            foreignKeyName: "rolPermisos_permisoId_fkey"
            columns: ["permisoId"]
            isOneToOne: false
            referencedRelation: "permisos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rolPermisos_rolId_fkey"
            columns: ["rolId"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios: {
        Row: {
          activo: boolean
          apellido: string
          createdAt: string
          id: string
          nombre: string
          rolId: number
          usuario: string
        }
        Insert: {
          activo?: boolean
          apellido: string
          createdAt?: string
          id: string
          nombre: string
          rolId: number
          usuario: string
        }
        Update: {
          activo?: boolean
          apellido?: string
          createdAt?: string
          id?: string
          nombre?: string
          rolId?: number
          usuario?: string
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_rolId_fkey"
            columns: ["rolId"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      tienePermiso: { Args: { codigopermiso: string }; Returns: boolean }
    }
    Enums: {
      cargoRegistrado:
        | "supervisorDistrital"
        | "supervisorDepartamental"
        | "pastorIglesiaLocal"
        | "sinCargo"
      denominativo: "pastor" | "pastora" | "obispo"
      fuenteVideo: "youtube" | "archivo"
      tipoArchivo: "pdf" | "ppt" | "doc" | "imagen" | "video" | "otro"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      cargoRegistrado: [
        "supervisorDistrital",
        "supervisorDepartamental",
        "pastorIglesiaLocal",
        "sinCargo",
      ],
      denominativo: ["pastor", "pastora", "obispo"],
      fuenteVideo: ["youtube", "archivo"],
      tipoArchivo: ["pdf", "ppt", "doc", "imagen", "video", "otro"],
    },
  },
} as const
