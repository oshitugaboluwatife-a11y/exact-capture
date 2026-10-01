import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const checkPromo = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: z.string().trim().min(3).max(20) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: agent } = await supabaseAdmin
      .from("agents")
      .select("full_name")
      .eq("promo_code", data.code.toUpperCase())
      .eq("status", "active")
      .maybeSingle();
    return agent ? { valid: true, agentFirstName: agent.full_name.split(" ")[0] } : { valid: false, agentFirstName: null };
  });

const bookingSchema = z.object({
  roomId: z.string().uuid(),
  guestName: z.string().trim().min(2).max(100),
  guestEmail: z.string().trim().email().max(255),
  guestPhone: z.string().trim().min(7).max(20),
  guests: z.number().int().min(1).max(8),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  promoCode: z.string().trim().max(20).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((d) => bookingSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ci = new Date(data.checkIn + "T00:00:00Z");
    const co = new Date(data.checkOut + "T00:00:00Z");
    const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
    const nights = Math.round((co.getTime() - ci.getTime()) / 86400000);
    if (ci < today) throw new Error("Check-in date cannot be in the past.");
    if (nights < 1 || nights > 60) throw new Error("Please choose valid dates.");

    const { data: room } = await supabaseAdmin.from("rooms").select("*").eq("id", data.roomId).eq("active", true).maybeSingle();
    if (!room) throw new Error("Room not available.");
    if (data.guests > room.capacity) throw new Error(`This room fits up to ${room.capacity} guests.`);

    const total = Number(room.price) * nights;
    let agentId: string | null = null;
    let promo: string | null = null;
    let rate = 0;
    if (data.promoCode) {
      const code = data.promoCode.toUpperCase();
      const { data: agent } = await supabaseAdmin.from("agents").select("user_id").eq("promo_code", code).eq("status", "active").maybeSingle();
      if (agent) {
        agentId = agent.user_id;
        promo = code;
        const { data: s } = await supabaseAdmin.from("settings").select("commission_rate").eq("id", 1).single();
        rate = Number(s?.commission_rate ?? 5);
      }
    }

    const { data: booking, error } = await supabaseAdmin
      .from("bookings")
      .insert({
        room_id: room.id,
        guest_name: data.guestName,
        guest_email: data.guestEmail,
        guest_phone: data.guestPhone,
        guests: data.guests,
        check_in: data.checkIn,
        check_out: data.checkOut,
        nights,
        total,
        promo_code: promo,
        agent_id: agentId,
        commission_rate: rate,
        commission_amount: Math.round((total * rate) / 100),
        notes: data.notes ?? "",
      })
      .select("booking_ref, total, nights")
      .single();
    if (error) {
      console.error(error);
      throw new Error("Could not save booking.");
    }
    return { ref: booking.booking_ref, total: Number(booking.total), nights: booking.nights, roomName: room.name, attributed: !!agentId };
  });
