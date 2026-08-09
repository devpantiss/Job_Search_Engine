export interface PortalMessage {
  id: string;
  jobId: string;
  applicationId?: string;
  employerId: string;
  employeeId: string;
  senderId: string;
  body: string;
  createdAt: string;
  jobTitle: string;
  employeeName: string;
  employerName: string;
  spocName: string;
}

export interface SendMessagePayload {
  jobId: string;
  applicationId?: string;
  body: string;
}
