"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { vapi } from "@/lib/vapi.sdk";
import { interviewer } from "@/constants";
import { createFeedback, createInterviewRecord } from "@/lib/actions/general.action";

enum CallStatus {
  INACTIVE = "INACTIVE",
  CONNECTING = "CONNECTING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

interface SavedMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

const Agent = ({
  userName,
  userId,
  interviewId,
  feedbackId,
  type,
  questions,
}: AgentProps) => {
  const router = useRouter();
  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
  const [messages, setMessages] = useState<SavedMessage[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastMessage, setLastMessage] = useState<string>("");

  // ✅ Use a ref to always have the latest messages in async callbacks
  const messagesRef = useRef<SavedMessage[]>([]);

  useEffect(() => {
    const onCallStart = () => {
      setCallStatus(CallStatus.ACTIVE);
    };

    const onCallEnd = () => {
      console.log("📞 Call ended! Setting status to FINISHED");
      setCallStatus(CallStatus.FINISHED);
    };

    const onMessage = (message: Message) => {
      if (message.type === "transcript" && message.transcriptType === "final") {
        const newMessage = { role: message.role, content: message.transcript };
        console.log("💬 New message received:", newMessage);
        // ✅ Update both state and ref
        messagesRef.current = [...messagesRef.current, newMessage];
        setMessages(messagesRef.current);
        console.log("📊 Total messages now:", messagesRef.current.length);
      }
    };

    const onSpeechStart = () => setIsSpeaking(true);
    const onSpeechEnd = () => setIsSpeaking(false);

    const onError = (error: Error) => {
      console.log("Vapi Error:", error);
      // ✅ Don't crash — just log. "Meeting ended due to ejection" comes from here.
    };

    vapi.on("call-start", onCallStart);
    vapi.on("call-end", onCallEnd);
    vapi.on("message", onMessage);
    vapi.on("speech-start", onSpeechStart);
    vapi.on("speech-end", onSpeechEnd);
    vapi.on("error", onError);

    return () => {
      vapi.off("call-start", onCallStart);
      vapi.off("call-end", onCallEnd);
      vapi.off("message", onMessage);
      vapi.off("speech-start", onSpeechStart);
      vapi.off("speech-end", onSpeechEnd);
      vapi.off("error", onError);
    };
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      setLastMessage(messages[messages.length - 1].content);
    }
  }, [messages]);

  // ✅ Separate effect just for handling call finish — uses ref for fresh messages
  useEffect(() => {
    if (callStatus !== CallStatus.FINISHED) return;

    console.log("🎯 Call finished! Type:", type, "Messages count:", messagesRef.current.length);

    const handleGenerateFeedback = async () => {
      console.log("🚀 handleGenerateFeedback called");
      console.log("📊 Messages to process:", messagesRef.current.length);
      console.log("🔗 Interview ID:", interviewId);
      console.log("👤 User ID:", userId);
      console.log("📄 Transcript messages:", messagesRef.current);

      if (!userId) {
        console.error("❌ Cannot create feedback without userId");
        router.push("/");
        return;
      }

      let resolvedInterviewId = interviewId ?? `generate-${userId}-${Date.now()}`;

      if (!interviewId && type === "generate") {
        console.log("🗃️ Creating interview record for generate flow");

        const interviewResult = await createInterviewRecord({
          role: "Generated Interview",
          type: "Generated",
          level: "Unknown",
          techstack: ["AI"],
          questions: [],
          userId: userId!,
        });

        if (interviewResult.success && interviewResult.interviewId) {
          resolvedInterviewId = interviewResult.interviewId;
          console.log("✅ Interview record created with ID:", resolvedInterviewId);
        } else {
          console.error("❌ Failed to create interview record for generate flow");
        }
      }

      const { success, feedbackId: id } = await createFeedback({
        interviewId: resolvedInterviewId,
        userId: userId!,
        transcript: messagesRef.current, // ✅ Always fresh
        feedbackId,
      });

      console.log("💾 Feedback creation result:", { success, feedbackId: id });

      if (success && id) {
        if (type === "interview") {
          console.log("✅ Feedback saved, redirecting to feedback page");
          router.push(`/interview/${resolvedInterviewId}/feedback`);
        } else {
          console.log("✅ Generate feedback saved, redirecting to generated feedback page");
          router.push(`/interview/${resolvedInterviewId}/feedback`);
        }
      } else {
        console.log("❌ Error saving feedback, redirecting to home");
        router.push("/");
      }
    };

    if (type === "generate") {
      console.log("📝 Generate type - creating and saving feedback before redirect");
      handleGenerateFeedback();
    } else {
      console.log("📝 Interview type - generating feedback");
      handleGenerateFeedback();
    }
  }, [callStatus]); // ✅ Only depends on callStatus

  const handleCall = async () => {
    setCallStatus(CallStatus.CONNECTING);

    if (type === "generate") {
      await vapi.start(process.env.NEXT_PUBLIC_VAPI_WORKFLOW_ID!, {
        variableValues: {
          username: userName,
          userid: userId,
        },
      });
    } else {
      let formattedQuestions = "";
      if (questions) {
        formattedQuestions = questions.map((q) => `- ${q}`).join("\n");
      }

      await vapi.start(interviewer, {
        variableValues: {
          questions: formattedQuestions,
        },
      });
    }
  };

  const handleDisconnect = () => {
    vapi.stop(); // ✅ Stop first, THEN status updates via onCallEnd event
  };

  return (
    <>
      <div className="call-view">
        <div className="card-interviewer">
          <div className="avatar">
            <Image
              src="/ai-avatar.png"
              alt="profile-image"
              width={65}
              height={54}
              className="object-cover"
            />
            {isSpeaking && <span className="animate-speak" />}
          </div>
          <h3>AI Interviewer</h3>
        </div>

        <div className="card-border">
          <div className="card-content">
            <Image
              src="/user-avatar.png"
              alt="profile-image"
              width={539}
              height={539}
              className="rounded-full object-cover size-30"
            />
            <h3>{userName}</h3>
          </div>
        </div>
      </div>

      {messages.length > 0 && (
        <div className="transcript-border">
          <div className="transcript">
            <p
              key={lastMessage}
              className={cn(
                "transition-opacity duration-500 opacity-0",
                "animate-fadeIn opacity-100"
              )}
            >
              {lastMessage}
            </p>
          </div>
        </div>
      )}

      <div className="w-full flex justify-center">
        {callStatus !== "ACTIVE" ? (
          <button className="relative btn-call" onClick={handleCall}>
            <span
              className={cn(
                "absolute animate-ping rounded-full opacity-75",
                callStatus !== "CONNECTING" && "hidden"
              )}
            />
            <span className="relative">
              {callStatus === "INACTIVE" || callStatus === "FINISHED"
                ? "Call"
                : ". . ."}
            </span>
          </button>
        ) : (
          <button className="btn-disconnect" onClick={handleDisconnect}>
            End
          </button>
        )}
      </div>
    </>
  );
};

export default Agent;