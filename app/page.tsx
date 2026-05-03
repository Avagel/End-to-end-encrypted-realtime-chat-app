import Image from "next/image";

// whisperbox/
// ├── app/
// │   ├── page.jsx                  # "/" route — check session, redirect
// │   ├── auth/
// │   │   └── page.jsx              # login / register
// │   ├── dashboard/
// │   │   └── page.jsx              # main messaging UI
// │   └── layout.jsx
// │
// ├── lib/
// │   ├── crypto.js                 # all your crypto helper functions
// │   ├── indexeddb.js              # storePrivateKey, loadPrivateKey, etc
// │   ├── api.js                    # all fetch calls to whisperbox backend
// │   └── buffers.js                # bufToBase64, base64ToBuf helpers
// │
// ├── context/
// │   └── AuthContext.jsx           # session, current user, private key in memory
// │
// └── components/
//     ├── MessageBubble.jsx
//     ├── ConversationList.jsx
//     └── MessageInput.jsx

export default function Home() {
  return <div>Welcome to Iruo chat app</div>;
}
