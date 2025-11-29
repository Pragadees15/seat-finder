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

function sessionName(code: "FN" | "AN"): string {
  return code === "FN" ? "Forenoon" : "Afternoon";
}

function sessionTime(code: "FN" | "AN"): string {
  return code === "FN" ? "10:00 AM - 01:00 PM" : "02:00 PM - 05:00 PM";
}

/**
 * Apple-style dark themed business card.
 * Minimal, elegant design with premium aesthetics.
 */
export function ExamCardPremium(props: { info: PremiumSeatInfo }) {
  const { info } = props;
  const sName = sessionName(info.session);
  const sTime = sessionTime(info.session);
  const venue = info.venue_name || "Main Campus";

  return (
    <div
      style={{
        width: 1050,
        height: 650,
        background: "linear-gradient(135deg, #0a0a0a 0%, #000000 50%, #0a0a0a 100%)",
        borderRadius: 32,
        padding: 40,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', system-ui, sans-serif",
        color: "#ffffff",
        position: "relative",
        overflow: "hidden",
        boxShadow: "0 25px 80px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(255, 255, 255, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Modern gradient overlays */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "50%",
          background: "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(99, 102, 241, 0.08) 0%, transparent 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          right: 0,
          width: "40%",
          height: "40%",
          background: "radial-gradient(circle, rgba(139, 92, 246, 0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      {/* Subtle grid texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          pointerEvents: "none",
          opacity: 0.3,
        }}
      />

      {/* Content Container */}
      <div style={{ position: "relative", zIndex: 1, flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Header Section */}
        <div style={{ marginBottom: 32 }}>
          <div
            style={{
              fontSize: 9,
              fontWeight: 500,
              letterSpacing: "2px",
              textTransform: "uppercase",
              color: "rgba(255, 255, 255, 0.45)",
              marginBottom: 8,
            }}
          >
            SRM INSTITUTE OF SCIENCE AND TECHNOLOGY
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: "-0.8px",
              lineHeight: 1.05,
              background: "linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.85) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Examination Pass
          </div>
        </div>

        {/* Main Content Grid */}
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 32 }}>
          {/* Left Column - Student Information */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Registration Number Card */}
            <div
              style={{
                background: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: 18,
                padding: 20,
                backdropFilter: "blur(10px)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "1px",
                  background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent)",
                }}
              />
              <div
                style={{
                  fontSize: 9,
                  fontWeight: 600,
                  letterSpacing: "1.2px",
                  textTransform: "uppercase",
                  color: "rgba(255, 255, 255, 0.45)",
                  marginBottom: 10,
                }}
              >
                Registration Number
              </div>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 700,
                  letterSpacing: "-0.5px",
                  fontFamily: "'SF Mono', 'Monaco', 'Menlo', monospace",
                  background: "linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.9) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  marginBottom: 8,
                }}
              >
                {info.registration_number}
              </div>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 500,
                  color: "rgba(255, 255, 255, 0.75)",
                  letterSpacing: "-0.2px",
                }}
              >
                {info.department}
              </div>
            </div>

            {/* Date & Session Card */}
            <div
              style={{
                background: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: 18,
                padding: 20,
                backdropFilter: "blur(10px)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "1px",
                  background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent)",
                }}
              />
              <div
                style={{
                  fontSize: 9,
                  fontWeight: 600,
                  letterSpacing: "1.2px",
                  textTransform: "uppercase",
                  color: "rgba(255, 255, 255, 0.45)",
                  marginBottom: 10,
                }}
              >
                Examination Date
              </div>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 700,
                  letterSpacing: "-0.3px",
                  color: "#ffffff",
                  marginBottom: 8,
                }}
              >
                {info.date}
              </div>
              <div
                style={{
                  display: "inline-block",
                  background: "rgba(99, 102, 241, 0.15)",
                  border: "1px solid rgba(99, 102, 241, 0.3)",
                  borderRadius: 6,
                  padding: "4px 10px",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "rgba(196, 181, 253, 1)",
                  marginBottom: 6,
                }}
              >
                {sName}
              </div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 400,
                  color: "rgba(255, 255, 255, 0.55)",
                  letterSpacing: "-0.1px",
                }}
              >
                {sTime}
              </div>
            </div>

            {/* Venue Card */}
            <div
              style={{
                background: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: 18,
                padding: 20,
                backdropFilter: "blur(10px)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "1px",
                  background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent)",
                }}
              />
              <div
                style={{
                  fontSize: 9,
                  fontWeight: 600,
                  letterSpacing: "1.2px",
                  textTransform: "uppercase",
                  color: "rgba(255, 255, 255, 0.45)",
                  marginBottom: 10,
                }}
              >
                Venue
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  color: "#ffffff",
                  letterSpacing: "-0.2px",
                  lineHeight: 1.3,
                }}
              >
                {venue}
              </div>
            </div>
          </div>

          {/* Right Column - Seat & Room Numbers */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
            {/* Room Number */}
            <div
              style={{
                background: "linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(139, 92, 246, 0.08) 100%)",
                border: "1px solid rgba(99, 102, 241, 0.2)",
                borderRadius: 20,
                padding: 36,
                textAlign: "center",
                backdropFilter: "blur(20px) saturate(180%)",
                WebkitBackdropFilter: "blur(20px) saturate(180%)",
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 8px 32px rgba(99, 102, 241, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "1px",
                  background: "linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.4), transparent)",
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: "1.5px",
                  textTransform: "uppercase",
                  color: "rgba(196, 181, 253, 0.7)",
                  marginBottom: 16,
                }}
              >
                Room Number
              </div>
              <div
                style={{
                  fontSize: 72,
                  fontWeight: 700,
                  letterSpacing: "-2px",
                  background: "linear-gradient(135deg, #ffffff 0%, rgba(196, 181, 253, 0.9) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  lineHeight: 1,
                }}
              >
                {info.room_number}
              </div>
            </div>

            {/* Seat Number */}
            <div
              style={{
                background: "linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(139, 92, 246, 0.08) 100%)",
                border: "1px solid rgba(99, 102, 241, 0.2)",
                borderRadius: 20,
                padding: 36,
                textAlign: "center",
                backdropFilter: "blur(20px) saturate(180%)",
                WebkitBackdropFilter: "blur(20px) saturate(180%)",
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 8px 32px rgba(99, 102, 241, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "1px",
                  background: "linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.4), transparent)",
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: "1.5px",
                  textTransform: "uppercase",
                  color: "rgba(196, 181, 253, 0.7)",
                  marginBottom: 16,
                }}
              >
                Seat Number
              </div>
              <div
                style={{
                  fontSize: 72,
                  fontWeight: 700,
                  letterSpacing: "-2px",
                  background: "linear-gradient(135deg, #ffffff 0%, rgba(196, 181, 253, 0.9) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  lineHeight: 1,
                }}
              >
                {info.seat_number}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            marginTop: 32,
            paddingTop: 20,
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 12,
            color: "rgba(255, 255, 255, 0.5)",
            fontWeight: 400,
            letterSpacing: "-0.1px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ opacity: 0.6 }}>⏰</span>
            <span>Report 30 minutes before exam time</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ opacity: 0.6 }}>🆔</span>
            <span>Valid ID card required</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExamCardPremium;


