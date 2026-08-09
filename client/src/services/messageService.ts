import api from "./api";
import { PortalMessage, SendMessagePayload } from "../types/message.types";

export const getMessages = async (): Promise<PortalMessage[]> => {
  const response = await api.get("/messages");
  return response.data;
};

export const sendMessage = async (payload: SendMessagePayload): Promise<PortalMessage> => {
  const response = await api.post("/messages", payload);
  return response.data;
};
