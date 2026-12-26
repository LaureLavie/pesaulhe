import Link from "next/link";
export default function Merci() {
  return (
    <div className="mx-auto max-w-xl px-6 py-40 text-center space-y-6">
      <h1 className="text-4xl">Merci, et à bientôt chez nous !</h1>
      <p>Votre paiement a été transmis. Vous recevrez la confirmation par e-mail.</p>
      <Link href="/" className="underline">Retour à l’accueil</Link>
    </div>
  );
}
