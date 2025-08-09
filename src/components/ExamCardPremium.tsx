"use client";

import React from "react";

export type PremiumSeatInfo = {
  registration_number: string;
  department: string;
  seat_number: string;
  room_number: string;
  venue_name?: string;
  date: string; // DD/MM/YYYY
  session: "FN" | "AN";
};

const COLORS = {
  navy: "#0D1B2A",
  blue: "#1B4B73",
  green: "#2E8B57",
  gold: "#FFD700",
  light_gray: "#F8FAFC",
  dark_gray: "#2D3748",
  medium_gray: "#4A5568",
  border: "#E1E5E9",
};

function sessionName(code: "FN" | "AN"): string {
  return code === "FN" ? "Forenoon" : "Afternoon";
}

/**
 * Premium exam card designed to mirror export_utils.py PDF structure.
 * Sized for A4 portrait at ~96dpi width. Use with html-to-image for PNG/PDF.
 */
export function ExamCardPremium(props: { info: PremiumSeatInfo }) {
  const { info } = props;
  const sName = sessionName(info.session);
  const venue = info.venue_name || "Main Campus";

  const now = new Date();
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const genDate = `${pad(now.getDate())} ${now.toLocaleString(undefined, { month: "long" })} ${now.getFullYear()} at ${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}`;
  const refCode = `SRM-SEAT-${info.registration_number.slice(-6)}-${now
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "")}`;

  const scheduleLine = info.session === "FN" ? "🌅 Forenoon Session: 10:00 AM - 01:00 PM" : "🌇 Afternoon Session: 02:00 PM - 05:00 PM";

  return (
    <div
      style={{
        width: 794, // ~A4 width at 96dpi
        background: "#ffffff",
        color: COLORS.dark_gray,
        fontFamily: "Helvetica, Arial, ui-sans-serif, system-ui",
        padding: 24,
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", color: COLORS.navy }}>
        <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>
          SRM INSTITUTE OF SCIENCE AND TECHNOLOGY
        </div>
        <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.blue, marginBottom: 24 }}>EXAMINATION SEAT ALLOCATION</div>
      </div>

      {/* Section: Student Information */}
      <SectionHeader>📋 STUDENT INFORMATION</SectionHeader>
      <Table
        rows={[
          [Label("Registration Number:"), HighlightValue(info.registration_number, COLORS.green)],
          [Label("Department:"), Value(info.department)],
        ]}
        colWidths={[180, 520 - 20]}
      />

      {/* Section: Examination Details */}
      <div style={{ height: 20 }} />
      <SectionHeader>🎓 EXAMINATION DETAILS</SectionHeader>
      <Table
        rows={[
          [Label("📅 Examination Date:"), Value(info.date)],
          [Label("⏰ Session:"), Value(`${sName} (${info.session})`)],
          [Label("🏫 Venue:"), HighlightValue(venue, COLORS.blue)],
          [Label("🏢 Room Number:"), HighlightValue(info.room_number, COLORS.green)],
          [Label("💺 Seat Number:"), HighlightValue(info.seat_number, COLORS.green)],
        ]}
        colWidths={[180, 520 - 20]}
      />

      {/* Section: Schedule */}
      <div style={{ height: 30 }} />
      <SectionHeader>⏰ EXAMINATION SCHEDULE</SectionHeader>
      <SingleColBox
        lines={[scheduleLine, "⏳ Duration: 3 Hours", "📝 Instructions: Report 30 minutes before exam time"]}
      />

      {/* Section: Instructions */}
      <div style={{ height: 30 }} />
      <SectionHeader>📋 IMPORTANT INSTRUCTIONS</SectionHeader>
      <Table
        rows={[
          [BoldKey("✅ Arrival Time:"), Value("Report 30 minutes before exam time")],
          [BoldKey("🆔 Required Documents:"), Value("Valid ID card and Hall Ticket")],
          [BoldKey("📱 Mobile Phones:"), Value("Not allowed inside examination hall")],
          [BoldKey("📝 Writing Materials:"), Value("Bring your own pen and pencil")],
          [BoldKey("⏰ Entry Guidelines:"), Value("Late entry not permitted after exam starts")],
        ]}
        colWidths={[200, 500 - 20]}
      />

      {/* Footer Divider */}
      <div style={{ height: 24 }} />
      <div
        style={{
          borderTop: `2px solid ${COLORS.border}`,
          margin: "8px 0",
        }}
      />
      <div style={{ height: 12 }} />

      {/* Footer */}
      <Table
        rows={[
          [BoldKey("📅 Generated:"), SmallValue(genDate)],
          [BoldKey("🏢 Source:"), SmallValue("SRM Exam Seat Finder - Official Portal")],
          [BoldKey("⚠️ Note:"), SmallValue("Computer-generated document. No signature required.")],
          [BoldKey("📋 Reference:"), SmallValue(refCode)],
        ]}
        colWidths={[180, 520 - 20]}
        size="sm"
      />
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 16,
        fontWeight: 700,
        color: COLORS.navy,
        background: COLORS.light_gray,
        padding: "8px 10px",
      }}
    >
      {children}
    </div>
  );
}

function Label(text: string) {
  return (
    <div style={{ color: COLORS.medium_gray, fontWeight: 700, fontSize: 12, lineHeight: 1.3 }}>{text}</div>
  );
}

function BoldKey(text: string) {
  return (
    <div style={{ color: COLORS.navy, fontWeight: 700, fontSize: 11, lineHeight: 1.3 }}>{text}</div>
  );
}

function Value(text: string) {
  return <div style={{ color: COLORS.dark_gray, fontSize: 14, lineHeight: 1.35 }}>{text}</div>;
}

function SmallValue(text: string) {
  return <div style={{ color: COLORS.dark_gray, fontSize: 12, lineHeight: 1.35 }}>{text}</div>;
}

function HighlightValue(text: string, bg: string) {
  return (
    <div
      style={{
        color: "#ffffff",
        fontWeight: 700,
        fontSize: 14,
        background: bg,
        padding: "8px 10px",
        borderRadius: 2,
        textAlign: "left",
      }}
    >
      {text}
    </div>
  );
}

function SingleColBox({ lines }: { lines: string[] }) {
  return (
    <div
      style={{
        background: COLORS.light_gray,
        border: `1px solid ${COLORS.border}`,
        color: COLORS.blue,
        padding: 15,
        fontSize: 12,
        lineHeight: 1.4,
      }}
    >
      {lines.map((l, i) => (
        <div key={i} style={{ margin: i === 0 ? 0 : "6px 0 0" }}>
          {l}
        </div>
      ))}
    </div>
  );
}

function Table(props: {
  rows: React.ReactNode[][];
  colWidths: [number, number];
  size?: "sm" | "md";
}) {
  const { rows, colWidths, size = "md" } = props;
  const cellPad = size === "sm" ? 8 : 12;
  const fontSize = size === "sm" ? 11 : 12;
  return (
    <div
      style={{
        width: "100%",
        border: `1px solid ${COLORS.border}`,
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      {rows.map((r, i) => (
        <div
          key={i}
          style={{
            display: "grid",
            gridTemplateColumns: `${colWidths[0]}px ${colWidths[1]}px`,
            borderBottom: i === rows.length - 1 ? "none" : `1px solid ${COLORS.border}`,
          }}
        >
          <div
            style={{
              padding: cellPad,
              borderRight: `1px solid ${COLORS.border}`,
              fontSize,
            }}
          >
            {r[0]}
          </div>
          <div style={{ padding: cellPad, fontSize }}>{r[1]}</div>
        </div>
      ))}
    </div>
  );
}

export default ExamCardPremium;


