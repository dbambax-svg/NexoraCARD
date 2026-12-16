/**
 * Convertit et compresse une image en chaîne Base64 pour stockage direct dans Firestore.
 * Réduit la résolution (max 900px) et compresse en JPEG de haute qualité pour respecter
 * le quota de 1 Mo par document Firestore tout en garantissant une excellente netteté.
 */
export function fileToBase64(file: File, maxWidth = 900, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    // Si ce n'est pas une image, retour brut du FileReader
    if (!file.type.startsWith('image/')) {
      const rawReader = new FileReader();
      rawReader.onload = () => resolve(rawReader.result as string);
      rawReader.onerror = (err) => reject(err);
      rawReader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const img = new Image();
      img.src = dataUrl;

      img.onload = () => {
        // Redimensionnement proportionnel si largeur > maxWidth
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        // Fond transparent préservé pour les PNG/SVG légers, sinon JPEG optimisé
        if (file.type === 'image/png' && file.size < 300 * 1024) {
          resolve(dataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        // Conversion finale en Base64 JPEG haute fidélité
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedBase64);
      };

      img.onerror = () => {
        // Fallback au dataURL brut en cas d'erreur de rendu
        resolve(dataUrl);
      };
    };

    reader.onerror = (error) => reject(error);
  });
}
