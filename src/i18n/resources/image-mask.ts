import type { Locale } from '../locale-registry';

export const en = {
  'image-mask.erase': 'Erase',
  'image-mask.restore': 'Restore',
  'image-mask.magicErase': 'Magic Erase',
  'image-mask.magicRestore': 'Magic Restore',
  'image-mask.brushSize': 'Brush size',
  'image-mask.hardness': 'Hardness',
  'image-mask.colorScope': 'Color selection',
  'image-mask.connected': 'Connected area',
  'image-mask.allColors': 'Similar colors',
  'image-mask.tolerance': 'Color range',
  'image-mask.error.transparentSample': 'Choose a point where the original image has visible color.',
  'image-mask.error.pixels': 'The image pixels could not be processed. Try a smaller image.',
} as const;

const zh = {
  'image-mask.erase': '擦除',
  'image-mask.restore': '恢复',
  'image-mask.magicErase': '魔法擦除',
  'image-mask.magicRestore': '魔法恢复',
  'image-mask.brushSize': '笔刷大小',
  'image-mask.hardness': '硬度',
  'image-mask.colorScope': '取色范围',
  'image-mask.connected': '相邻区域',
  'image-mask.allColors': '相似颜色',
  'image-mask.tolerance': '颜色范围',
  'image-mask.error.transparentSample': '请在原图有可见颜色的位置取色。',
  'image-mask.error.pixels': '无法处理图片像素，请尝试较小的图片。',
} as const;

const zhHant = {
  'image-mask.erase': '擦除',
  'image-mask.restore': '還原',
  'image-mask.magicErase': '魔法擦除',
  'image-mask.magicRestore': '魔法還原',
  'image-mask.brushSize': '筆刷大小',
  'image-mask.hardness': '硬度',
  'image-mask.colorScope': '取色範圍',
  'image-mask.connected': '相鄰區域',
  'image-mask.allColors': '相似色彩',
  'image-mask.tolerance': '色彩範圍',
  'image-mask.error.transparentSample': '請在原圖有可見顏色的位置取色。',
  'image-mask.error.pixels': '無法處理圖片像素，請嘗試較小的圖片。',
} as const;

const ja = {
  'image-mask.erase': "消去",
  'image-mask.restore': "復元",
  'image-mask.magicErase': "マジック消去",
  'image-mask.magicRestore': "マジック復元",
  'image-mask.brushSize': "ブラシサイズ",
  'image-mask.hardness': "硬さ",
  'image-mask.colorScope': "色の選択範囲",
  'image-mask.connected': "隣接",
  'image-mask.allColors': "画像全体",
  'image-mask.tolerance': "許容値",
  'image-mask.error.transparentSample': "元の画像で色が見える位置を選んでください。",
  'image-mask.error.pixels': "画素を処理できませんでした。小さい画像をお試しください。",
} as const;

const ko = {
  'image-mask.erase': "지우기",
  'image-mask.restore': "복원",
  'image-mask.magicErase': "마법 지우개",
  'image-mask.magicRestore': "마법 복원",
  'image-mask.brushSize': "브러시 크기",
  'image-mask.hardness': "경도",
  'image-mask.colorScope': "색상 선택 범위",
  'image-mask.connected': "인접 영역",
  'image-mask.allColors': "전체 이미지",
  'image-mask.tolerance': "허용 오차",
  'image-mask.error.transparentSample': "원본에서 색상이 보이는 지점을 선택하세요.",
  'image-mask.error.pixels': "이미지 픽셀을 처리할 수 없습니다. 더 작은 이미지를 사용하세요.",
} as const;

const es = {
  'image-mask.erase': "Borrar",
  'image-mask.restore': "Restaurar",
  'image-mask.magicErase': "Borrado mágico",
  'image-mask.magicRestore': "Restauración mágica",
  'image-mask.brushSize': "Tamaño del pincel",
  'image-mask.hardness': "Dureza",
  'image-mask.colorScope': "Selección de color",
  'image-mask.connected': "Zona contigua",
  'image-mask.allColors': "Toda la imagen",
  'image-mask.tolerance': "Tolerancia",
  'image-mask.error.transparentSample': "Elige un punto de la imagen original donde se vea el color.",
  'image-mask.error.pixels': "No se pudieron procesar los píxeles. Prueba con una imagen más pequeña.",
} as const;

const ptBR = {
  'image-mask.erase': "Apagar",
  'image-mask.restore': "Restaurar",
  'image-mask.magicErase': "Borracha mágica",
  'image-mask.magicRestore': "Restauração mágica",
  'image-mask.brushSize': "Tamanho do pincel",
  'image-mask.hardness': "Dureza",
  'image-mask.colorScope': "Seleção por cor",
  'image-mask.connected': "Área conectada",
  'image-mask.allColors': "Imagem inteira",
  'image-mask.tolerance': "Tolerância",
  'image-mask.error.transparentSample': "Escolha um ponto da imagem original onde a cor esteja visível.",
  'image-mask.error.pixels': "Não foi possível processar os pixels. Tente uma imagem menor.",
} as const;

const de = {
  'image-mask.erase': "Radieren",
  'image-mask.restore': "Wiederherstellen",
  'image-mask.magicErase': "Magisch radieren",
  'image-mask.magicRestore': "Magisch wiederherstellen",
  'image-mask.brushSize': "Pinselgröße",
  'image-mask.hardness': "Härte",
  'image-mask.colorScope': "Farbbereich",
  'image-mask.connected': "Zusammenhängend",
  'image-mask.allColors': "Ganzes Bild",
  'image-mask.tolerance': "Toleranz",
  'image-mask.error.transparentSample': "Wähle eine sichtbare Farbe im Originalbild.",
  'image-mask.error.pixels': "Die Pixel ließen sich nicht verarbeiten. Probiere ein kleineres Bild.",
} as const;

const fr = {
  'image-mask.erase': "Gomme",
  'image-mask.restore': "Restaurer",
  'image-mask.magicErase': "Gomme magique",
  'image-mask.magicRestore': "Restauration magique",
  'image-mask.brushSize': "Taille du pinceau",
  'image-mask.hardness': "Dureté",
  'image-mask.colorScope': "Sélection de couleurs",
  'image-mask.connected': "Zone contiguë",
  'image-mask.allColors': "Image entière",
  'image-mask.tolerance': "Tolérance",
  'image-mask.error.transparentSample': "Choisissez un point de l’image d’origine où la couleur est visible.",
  'image-mask.error.pixels': "Impossible de traiter les pixels. Essayez une image plus petite.",
} as const;

const ru = {
  'image-mask.erase': "Стереть",
  'image-mask.restore': "Восстановить",
  'image-mask.magicErase': "Волшебный ластик",
  'image-mask.magicRestore': "Волшебное восстановление",
  'image-mask.brushSize': "Размер кисти",
  'image-mask.hardness': "Жёсткость",
  'image-mask.colorScope': "Выбор по цвету",
  'image-mask.connected': "Смежная область",
  'image-mask.allColors': "Всё изображение",
  'image-mask.tolerance': "Допуск",
  'image-mask.error.transparentSample': "Выберите точку исходного изображения, где виден цвет.",
  'image-mask.error.pixels': "Не удалось обработать пиксели. Попробуйте изображение меньшего размера.",
} as const;

const it = {
  'image-mask.erase': "Cancella",
  'image-mask.restore': "Ripristina",
  'image-mask.magicErase': "Gomma magica",
  'image-mask.magicRestore': "Ripristino magico",
  'image-mask.brushSize': "Dimensione pennello",
  'image-mask.hardness': "Durezza",
  'image-mask.colorScope': "Selezione per colore",
  'image-mask.connected': "Area contigua",
  'image-mask.allColors': "Intera immagine",
  'image-mask.tolerance': "Tolleranza",
  'image-mask.error.transparentSample': "Scegli un punto dell’originale in cui il colore è visibile.",
  'image-mask.error.pixels': "Impossibile elaborare i pixel. Prova con un’immagine più piccola.",
} as const;

const nl = {
  'image-mask.erase': "Wissen",
  'image-mask.restore': "Herstellen",
  'image-mask.magicErase': "Magisch wissen",
  'image-mask.magicRestore': "Magisch herstellen",
  'image-mask.brushSize': "Penseelgrootte",
  'image-mask.hardness': "Hardheid",
  'image-mask.colorScope': "Kleurselectie",
  'image-mask.connected': "Aangrenzend",
  'image-mask.allColors': "Hele afbeelding",
  'image-mask.tolerance': "Tolerantie",
  'image-mask.error.transparentSample': "Kies een punt met zichtbare kleur in de originele afbeelding.",
  'image-mask.error.pixels': "De pixels konden niet worden verwerkt. Probeer een kleinere afbeelding.",
} as const;

const pl = {
  'image-mask.erase': "Wymaż",
  'image-mask.restore': "Przywróć",
  'image-mask.magicErase': "Magiczna gumka",
  'image-mask.magicRestore': "Magiczne przywracanie",
  'image-mask.brushSize': "Rozmiar pędzla",
  'image-mask.hardness': "Twardość",
  'image-mask.colorScope': "Zaznaczanie według koloru",
  'image-mask.connected': "Obszar ciągły",
  'image-mask.allColors': "Cały obraz",
  'image-mask.tolerance': "Tolerancja",
  'image-mask.error.transparentSample': "Wybierz punkt na oryginale, w którym widać kolor.",
  'image-mask.error.pixels': "Nie udało się przetworzyć pikseli. Spróbuj użyć mniejszego obrazu.",
} as const;

const tr = {
  'image-mask.erase': "Sil",
  'image-mask.restore': "Geri yükle",
  'image-mask.magicErase': "Sihirli silgi",
  'image-mask.magicRestore': "Sihirli geri yükleme",
  'image-mask.brushSize': "Fırça boyutu",
  'image-mask.hardness': "Sertlik",
  'image-mask.colorScope': "Renge göre seçim",
  'image-mask.connected': "Bitişik alan",
  'image-mask.allColors': "Görselin tamamı",
  'image-mask.tolerance': "Tolerans",
  'image-mask.error.transparentSample': "Özgün görselde rengin göründüğü bir nokta seçin.",
  'image-mask.error.pixels': "Pikseller işlenemedi. Daha küçük bir görsel deneyin.",
} as const;

const id = {
  'image-mask.erase': "Hapus",
  'image-mask.restore': "Pulihkan",
  'image-mask.magicErase': "Penghapus ajaib",
  'image-mask.magicRestore': "Pemulihan ajaib",
  'image-mask.brushSize': "Ukuran kuas",
  'image-mask.hardness': "Kekerasan",
  'image-mask.colorScope': "Pemilihan warna",
  'image-mask.connected': "Area tersambung",
  'image-mask.allColors': "Seluruh gambar",
  'image-mask.tolerance': "Toleransi",
  'image-mask.error.transparentSample': "Pilih titik pada gambar asli yang warnanya terlihat.",
  'image-mask.error.pixels': "Piksel tidak dapat diproses. Coba gambar yang lebih kecil.",
} as const;

export const translations = { zh, 'zh-Hant': zhHant, ja, ko, es, 'pt-BR': ptBR, de, fr, ru, it, nl, pl, tr, id } as const satisfies Record<Exclude<Locale, 'en'>, Record<keyof typeof en, string>>;
