export type Role = 'admin' | 'secretary' | 'user';
export type MeetingStatus = 'draft' | 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
export type MeetingType = 'regular' | 'urgent' | 'special';
export type AgendaStatus = 'pending' | 'discussed' | 'approved' | 'deferred' | 'cancelled';
export type ActionStatus = 'open' | 'in_progress' | 'done' | 'cancelled';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type ParticipantStatus = 'pending' | 'accepted' | 'declined' | 'attended';

export interface User {
  id: number;
  employee_id: string;
  full_name: string;
  email: string;
  role: Role;
  department?: string;
  phone?: string;
  avatar_url?: string;
  is_active: number;
  created_at: string;
}

export interface Meeting {
  id: number;
  title: string;
  description?: string;
  meeting_date: string;
  location?: string;
  meeting_type: MeetingType;
  status: MeetingStatus;
  created_by: number;
  created_by_name?: string;
  chairman_id?: number;
  chairman_name?: string;
  secretary_id?: number;
  secretary_name?: string;
  participant_count?: number;
  agenda_count?: number;
  pre_agenda_1?: string;
  pre_agenda_2?: string;
  pre_agenda_3?: string;
  agendas?: Agenda[];
  participants?: Participant[];
  created_at: string;
}

export interface MeetingDocument {
  id: number;
  agenda_id?: number;
  meeting_id?: number;
  doc_type: 'file' | 'link';
  filename: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  file_path: string;
  link_url?: string;
  link_name?: string;
  uploaded_by: number;
  uploader_name?: string;
  created_at: string;
}

export interface Agenda {
  id: number;
  meeting_id: number;
  order_no: number;
  title: string;
  description?: string;
  duration_min?: number;
  presenter_id?: number;
  presenter_name?: string;
  status: AgendaStatus;
  doc_count?: number;
  summary?: string;
  resolution?: string;
  summary_by?: number;
  summary_by_name?: string;
  summary_at?: string;
  documents?: MeetingDocument[];
  created_at: string;
}

export interface Participant {
  id: number;
  meeting_id: number;
  user_id: number;
  full_name: string;
  department?: string;
  email: string;
  role: 'attendee' | 'observer' | 'invitee';
  status: ParticipantStatus;
  invited_at: string;
  responded_at?: string;
}

export interface MeetingMinutes {
  id: number;
  meeting_id: number;
  content: string;
  status: 'draft' | 'pending_approval' | 'approved';
  approved_by?: number;
  approved_by_name?: string;
  approved_at?: string;
  created_by: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface ActionItem {
  id: number;
  meeting_id: number;
  meeting_title?: string;
  agenda_id?: number;
  agenda_title?: string;
  description: string;
  assigned_to?: number;
  assigned_to_name?: string;
  due_date?: string;
  priority: Priority;
  status: ActionStatus;
  created_by: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: { msg: string; param: string }[];
}
