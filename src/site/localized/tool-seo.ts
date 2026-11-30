export const localizedToolSeo = {
  "audio-trimmer": {
    "zh-Hant": {
      "title": "線上音訊剪輯工具 - 裁切 MP3、WAV 和 FLAC | Tool4Furry",
      "description": "線上裁切 MP3、WAV 等音訊，透過視覺化波形精確選擇片段，支援刪除選區、迴圈試聽、淡入淡出及多格式匯出。最大支援 512 MiB 檔案，全部在瀏覽器本機處理。",
      "h1": "音訊剪輯",
      "intro": "透過視覺化波形精確裁切音訊，保留喜歡的片段或刪除不需要的內容，試聽編輯結果並匯出為所需格式。",
      "steps": [
        "匯入音訊：選擇或拖入本機音訊檔案，等待產生波形。",
        "選擇範圍：拖曳波形選區或輸入精確起止時間，選擇保留或刪除選區。",
        "試聽與調整：播放編輯結果，按需縮放波形、迴圈試聽及設定淡入淡出。",
        "匯出音訊：選擇輸出格式與編碼品質，完成處理後儲存音訊檔案。"
      ],
      "limitations": [
        "支援最大 512 MiB 的本機音訊檔案，不設定固定三分鐘長度限制。實際處理能力取決於瀏覽器與裝置。",
        "支援瀏覽器及媒體處理引擎能夠解碼的單聲道和立體聲音訊。",
        "支援保留或刪除單個連續選區、毫秒級時間輸入和線性淡入淡出，不提供多軌音訊編輯。",
        "支援 MP3、PCM16 WAV、FLAC，以及瀏覽器編碼能力允許時的 M4A/AAC 和 OGG/Opus。具體可用格式取決於執行環境。",
        "記憶體輸出預算為 256 MiB，更大的輸出需要瀏覽器支援直接檔案寫入。有損編碼可能產生少量編碼延遲與填充。",
        "所有音訊處理均在瀏覽器本機完成，不上傳或持久儲存原始音訊。"
      ],
      "faq": [
        {
          "question": "可以裁切超過三分鐘的音訊嗎？",
          "answer": "可以。工具採用分塊音訊解碼，不再設定固定三分鐘限制，支援最大 512 MiB 的輸入檔案。實際處理能力取決於裝置和音訊格式。"
        },
        {
          "question": "保留選區和刪除選區有什麼區別？",
          "answer": "保留選區只匯出選取的範圍；刪除選區會移除選取的片段，並將剩餘的前後音訊按原順序連線。"
        },
        {
          "question": "裁切音訊會降低音質嗎？",
          "answer": "MP3、AAC 和 Opus 使用有損編碼。WAV 和 FLAC 可以避免額外的有失真壓縮，但位深轉換或必要的取樣率轉換仍可能改變原始樣本。工具不承諾無損保留原檔案位元組。"
        },
        {
          "question": "音訊檔案會上傳伺服器嗎？",
          "answer": "不會。檔案讀取、波形產生、試聽、裁切和編碼均在目前瀏覽器內完成。"
        }
      ]
    },
    "ja": {
      "title": "オンライン音声トリミング - 波形で範囲指定・試聴・書き出し | Tool4Furry",
      "description": "ブラウザーで波形を操作し、音声を正確にトリミングします。範囲指定、試聴、フェード、複数形式の書き出しに対応し、最大 512 MiB のファイルをローカルで処理します。",
      "h1": "音声トリミング",
      "intro": "波形を見ながら音声をトリミングします。必要な部分だけ残すことも、不要な部分を取り除くこともできます。結果を試聴し、好きな形式で保存できます。",
      "steps": [
        "オーディオをインポート:ローカルオーディオファイルを選択し、その波形が表示されるのを待ちます。",
        "範囲を選択します。選択ハンドルをドラッグするか、正確な開始時間と終了時刻を入力します。選択した範囲を維持または削除するかどうかを選択します。",
        "プレビューと調整:編集されたオーディオをオーディション、波形にズーム、ループ再生、必要に応じてフェードを調整します。",
        "エクスポートオーディオ:出力形式とエンコーディング品質を選択し、処理されたオーディオファイルを保存します。"
      ],
      "limitations": [
        "手元の音声ファイルを最大 512 MiB まで読み込めます。3 分などの固定の再生時間制限はありません。実際の処理能力はブラウザーと端末によって異なります。",
        "ブラウザーとメディア処理エンジンがデコードできるモノラル音声およびステレオ音声に対応します。",
        "連続した 1 区間を残す、または取り除く操作と、ミリ秒単位の時刻指定、リニアフェードに対応します。マルチトラック編集には対応していません。",
        "MP3、PCM16 WAV、FLAC に対応します。ブラウザーが対応している場合は M4A／AAC、OGG／Opus も利用できます。実際の出力形式は実行環境によって異なります。",
        "メモリ上での出力は 256 MiB までです。より大きいファイルには、ブラウザーの直接書き込み機能が必要です。非可逆エンコードでは、わずかな遅延や余分なサンプルが生じる場合があります。",
        "音声はブラウザー内で処理し、元の音声をアップロードしたり永続的に保存したりすることはありません。"
      ],
      "faq": [
        {
          "question": "3 分を超える音声も編集できますか？",
          "answer": "音声を分割してデコードするため、3 分などの固定の再生時間制限はありません。最大 512 MiB のファイルを読み込めます。実際の処理能力は端末や音声形式によって異なります。"
        },
        {
          "question": "選んだ範囲を残す操作と、取り除く操作の違いは？",
          "answer": "範囲を残すと、選んだ区間だけを書き出します。範囲を取り除くと、その区間を削除し、前後に残った音声を元の順番でつなぎます。"
        },
        {
          "question": "トリミングすると音質が下がりますか？",
          "answer": "MP3、AAC、Opus は非可逆形式です。WAV と FLAC は追加の非可逆圧縮を行いませんが、ビット深度の変換や必要なリサンプリングで元のサンプルが変わる場合があります。元のバイト列と一致することは保証しません。"
        },
        {
          "question": "音声ファイルはサーバーにアップロードされますか？",
          "answer": "ファイルはアップロードされません。読み込み、波形の生成、再生、トリミング、エンコードはブラウザー内で行います。"
        }
      ]
    },
    "ko": {
      "title": "온라인 오디오 자르기 · MP3, WAV, FLAC | Tool4Furry",
      "description": "파형에서 구간을 정밀하게 선택해 재생하거나 페이드를 적용하고 다양한 형식으로 내보낼 수 있습니다. 최대 512 MiB의 파일을 브라우저에서 처리합니다.",
      "h1": "오디오 자르기",
      "intro": "파형을 보며 오디오를 자르세요. 필요한 구간만 선택하고 미리 들은 뒤 원하는 형식으로 저장할 수 있습니다.",
      "steps": [
        "오디오 가져오기: 파일을 선택하거나 끌어 놓은 뒤 파형이 표시될 때까지 기다리세요.",
        "구간 선택: 핸들을 드래그하거나 정확한 시작과 끝 시각을 입력하세요. 선택한 구간을 남길지 삭제할지 고르세요.",
        "미리 듣기 및 조정: 편집 결과를 들어 보고 파형 확대, 반복 재생, 페이드 설정을 필요에 따라 조정하세요.",
        "오디오 내보내기: 출력 형식과 인코딩 품질을 선택한 다음 결과를 저장하세요."
      ],
      "limitations": [
        "기기에 있는 오디오 파일을 최대 512 MiB까지 지원합니다. 재생 시간에 고정된 3분 제한은 없습니다. 처리 용량은 브라우저와 기기에 따라 달라집니다.",
        "브라우저 및 미디어 프로세싱 엔진에 의해 디코딩 될 수있는 단청 및 스테레오 오디오를 지원합니다.",
        "연속된 구간 하나를 남기거나 제거하고, 밀리초 단위로 시각을 지정하거나 선형 페이드를 적용할 수 있습니다. 여러 트랙을 편집하는 기능은 지원하지 않습니다.",
        "지원 MP3, PCM16 WAV 및 FLAC, 브라우저에 의해 지원될 때 M4A/ AAC 및 OGG/Opus와 더불어. 유효한 체재는 런타임 환경에 달려 있습니다.",
        "메모리에서 만드는 출력은 256 MiB까지 지원합니다. 더 큰 파일은 직접 파일 쓰기를 지원하는 브라우저에서만 만들 수 있습니다. 손실 인코더는 작은 지연이나 패딩을 추가할 수 있습니다.",
        "오디오 프로세싱은 소스 오디오를 저장하거나 영구적으로 저장하지 않고 브라우저에서 로컬로 실행됩니다."
      ],
      "faq": [
        {
          "question": "3분이 넘는 오디오도 자를 수 있나요?",
          "answer": "예. 오디오를 나누어 디코딩하며 최대 512 MiB를 지원합니다. 재생 시간에 고정된 3분 제한은 없으나 실제 처리 용량은 기기와 오디오 형식에 따라 달라집니다."
        },
        {
          "question": "선택 구간을 남기는 것과 제거하는 것은 어떻게 다른가요?",
          "answer": "구간을 남기면 선택된 부분만 내보냅니다. 구간을 제거하면 선택된 부분을 잘라내고 나머지 오디오를 원래 순서로 이어 붙입니다."
        },
        {
          "question": "오디오를 자르면 음질이 낮아지나요?",
          "answer": "MP3, AAC, Opus는 손실 인코딩을 사용합니다. WAV와 FLAC는 추가 손실 압축을 피할 수 있지만 비트 깊이나 샘플레이트를 바꾸는 과정에서 샘플이 달라질 수 있습니다. 원본과 바이트 단위로 같다는 보장은 없습니다."
        },
        {
          "question": "오디오 파일이 서버로 업로드되나요?",
          "answer": "아니요. 파일 읽기, 파형 생성, 재생, 트리밍 및 인코딩은 브라우저에서 로컬로 이동합니다."
        }
      ]
    },
    "es": {
      "title": "Recortador de audio en línea – Recortar y exportar sin subir archivos | Tool4Furry",
      "description": "Selecciona, escucha y exporta un fragmento de audio con precisión.",
      "h1": "Recortador de audio",
      "intro": "Recorta audio con una forma de onda interactiva. Conserva lo que necesitas, elimina las partes que sobran, escucha el resultado y expórtalo en el formato que prefieras.",
      "steps": [
        "Importar audio: Elija o suelte un archivo de audio local y espere a que aparezca su forma de onda.",
        "Seleccione una gama: Arrastre las manijas de selección o introduzca los tiempos de inicio y final precisos. Elija si desea guardar o eliminar el rango seleccionado.",
        "Vista previa y ajuste: Audición del audio editado, zoom en la forma de onda, reproducción de bucle y ajuste de modas cuando sea necesario.",
        "Exportar audio: Elija un formato de salida y calidad de codificación, a continuación, guardar el archivo de audio procesado."
      ],
      "limitations": [
        "Admite archivos locales de hasta 512 MiB, sin límite fijo de tres minutos. La capacidad de procesamiento depende del navegador y del dispositivo.",
        "Admite audio mono y estéreo que puedan decodificar el navegador y el motor multimedia.",
        "Puedes conservar o eliminar un tramo continuo, introducir tiempos con precisión de milisegundos y aplicar fundidos lineales. No admite edición multipista.",
        "Admite MP3, WAV PCM16 y FLAC. M4A/AAC y OGG/Opus están disponibles si el navegador es compatible. Los formatos dependen del entorno de ejecución.",
        "La exportación en memoria admite hasta 256 MiB. Para exportar archivos mayores es necesario que el navegador permita escribirlos directamente. Los codificadores con pérdida pueden añadir un pequeño retardo o relleno.",
        "El audio se procesa en tu navegador. El archivo de origen no se sube ni se guarda de forma permanente."
      ],
      "faq": [
        {
          "question": "¿Puedo recortar audio más de tres minutos?",
          "answer": "Sí. La herramienta utiliza la decodificación de audio recortada sin un límite fijo de tres minutos y acepta archivos hasta 512 MiB. La capacidad de procesamiento real depende de su dispositivo y formato de audio."
        },
        {
          "question": "¿Cuál es la diferencia entre mantener y eliminar una selección?",
          "answer": "Mantener una selección exporta sólo el rango seleccionado. La eliminación de una selección elimina ese rango y se une al audio restante en su orden original."
        },
        {
          "question": "¿El recortado reduce la calidad del audio?",
          "answer": "MP3, AAC y Opus usan la codificación perdida. WAV y FLAC evitan la compresión de pérdida adicional, pero la conversión de bits o el muestreo necesario puede cambiar las muestras originales. La preservación de byte-for-byte no está garantizada."
        },
        {
          "question": "¿Mis archivos de audio se suben a un servidor?",
          "answer": "No. La lectura de archivos, generación de ondas, reproducción, recortado y codificación tienen lugar localmente en su navegador."
        }
      ]
    },
    "pt-BR": {
      "title": "Cortar áudio online em MP3, WAV e FLAC | Tool4Furry",
      "description": "Corte áudio pela forma de onda, selecione trechos com precisão, ouça a prévia e exporte em vários formatos. Processe até 512 MiB no navegador.",
      "h1": "Cortar áudio",
      "intro": "Corte áudio com uma forma de onda interativa. Mantenha os trechos desejados, remova o restante, ouça a prévia e salve no formato preferido.",
      "steps": [
        "Importação de áudio: Escolha ou deixe cair um arquivo de áudio local e espere que sua forma de onda apareça.",
        "Selecione um trecho. Arraste as alças de seleção ou digite os horários exatos de início e fim. Escolha se deseja manter ou remover o trecho selecionado.",
        "Análise e ajuste: Auditar o áudio editado, ampliar a forma de onda, reproduzir o circuito e ajustar os apagamentos quando necessário.",
        "Exportar áudio: Escolha um formato de saída e qualidade de codificação, em seguida, salve o arquivo de áudio processado."
      ],
      "limitations": [
        "Suporta arquivos de áudio locais até 512 MiB sem um limite de duração fixo de três minutos. A capacidade de processamento depende do seu navegador e dispositivo.",
        "Suporta áudio mono e estéreo que pode ser decodificado pelo navegador e pelo motor de processamento de mídia.",
        "Permite manter ou remover um único trecho contínuo, ajustar o tempo com precisão de milissegundos e aplicar transições lineares de volume. A ferramenta não faz edição de várias faixas.",
        "Oferece MP3, WAV PCM16 e FLAC. M4A/AAC e OGG/Opus também ficam disponíveis quando o navegador oferece suporte. Os formatos podem variar conforme o ambiente de execução.",
        "O limite para exportações em memória é de 256 MiB. Exportações maiores exigem um navegador que permita gravar diretamente no arquivo. A codificação com perdas pode acrescentar um pequeno atraso e preenchimento.",
        "O processamento de áudio é executado localmente no seu navegador sem carregar ou armazenar persistentemente o áudio de origem."
      ],
      "faq": [
        {
          "question": "Posso cortar áudio por mais de três minutos?",
          "answer": "Sim. A ferramenta usa decodificação de áudio em pedaços sem um limite fixo de três minutos e aceita arquivos até 512 MiB. A capacidade de processamento real depende do seu dispositivo e formato de áudio."
        },
        {
          "question": "Qual é a diferença entre manter uma seleção e removê-la?",
          "answer": "Manter uma seleção exporta apenas o intervalo selecionado. Remover uma seleção elimina esse intervalo e junta o áudio restante em sua ordem original."
        },
        {
          "question": "O corte reduz a qualidade do áudio?",
          "answer": "MP3, AAC e Opus usam codificação de perdas. WAV e FLAC evitam compressão de perdas adicionais, mas a conversão de profundidade de bits ou a repetição necessária ainda podem alterar as amostras originais."
        },
        {
          "question": "Os meus arquivos de áudio estão carregados num servidor?",
          "answer": "A leitura de arquivos, a geração de forma de onda, a reprodução, o corte e a codificação ocorrem localmente no seu navegador."
        }
      ]
    },
    "de": {
      "title": "Audio online schneiden – MP3, WAV und FLAC | Tool4Furry",
      "description": "Schneide Audio mit einer interaktiven Wellenform, präziser Auswahl und Blenden. Verarbeite Dateien bis 512 MiB lokal im Browser und exportiere den Ausschnitt im gewünschten Format.",
      "h1": "Audio schneiden",
      "intro": "Wähle in der interaktiven Wellenform den gewünschten Abschnitt. Höre die Vorschau an, füge Blenden hinzu und exportiere den Ausschnitt.",
      "steps": [
        "Audio importieren. Wähle eine lokale Audiodatei oder ziehe sie in den Arbeitsbereich. Warte, bis die Wellenform erscheint.",
        "Abschnitt auswählen. Ziehe an den Auswahlgriffen oder gib genaue Start- und Endzeiten ein. Lege fest, ob der ausgewählte Abschnitt behalten oder entfernt wird.",
        "Anhören und anpassen. Höre den Schnitt in der Vorschau an, zoome in die Wellenform, wiederhole die Wiedergabe oder passe die Blenden an.",
        "Audio exportieren. Wähle Ausgabeformat und Kodierqualität und speichere die bearbeitete Datei."
      ],
      "limitations": [
        "Unterstützt lokale Audiodateien bis 512 MiB ohne feste Dreiminutengrenze. Die Kapazität hängt vom Browser und Gerät ab.",
        "Unterstützt Mono und Stereo, soweit der Browser und die Medienverarbeitung das Format dekodieren können.",
        "Ein zusammenhängender Abschnitt lässt sich behalten oder entfernen. Zeiten sind millisekundengenau einstellbar und lineare Blenden möglich. Mehrspurbearbeitung wird nicht unterstützt.",
        "Unterstützt MP3, PCM16-WAV und FLAC. M4A/AAC und OGG/Opus sind je nach Browser verfügbar.",
        "Exporte im Arbeitsspeicher sind auf 256 MiB begrenzt. Größere Exporte erfordern direktes Speichern durch den Browser. Verlustbehaftete Formate können kleine Verzögerungen und Auffüllungen erzeugen.",
        "Die Verarbeitung läuft lokal im Browser. Die ursprüngliche Audiodatei wird nicht hochgeladen oder dauerhaft gespeichert."
      ],
      "faq": [
        {
          "question": "Kann ich Audio schneiden, das länger als drei Minuten ist?",
          "answer": "Ja. Das Tool dekodiert Audio abschnittsweise und akzeptiert Dateien bis 512 MiB ohne feste Dreiminutengrenze. Die praktische Kapazität hängt vom Gerät und Format ab."
        },
        {
          "question": "Was ist der Unterschied zwischen „Auswahl behalten“ und „Auswahl entfernen“?",
          "answer": "„Auswahl behalten“ exportiert nur den ausgewählten Abschnitt. „Auswahl entfernen“ lässt ihn aus und fügt die übrigen Teile in ihrer ursprünglichen Reihenfolge zusammen."
        },
        {
          "question": "Verringert der Schnitt die Audioqualität?",
          "answer": "MP3, AAC und Opus sind verlustbehaftet. WAV und FLAC vermeiden zusätzliche verlustbehaftete Komprimierung. Änderungen der Bittiefe oder Abtastrate können die Samples dennoch verändern. Eine bytegenaue Kopie ist nicht garantiert."
        },
        {
          "question": "Werden meine Audiodateien auf einen Server hochgeladen?",
          "answer": "Nein. Lesen, Wellenform, Wiedergabe, Schnitt und Kodierung finden lokal im Browser statt."
        }
      ]
    },
    "fr": {
      "title": "Couper des fichiers audio MP3, WAV et FLAC en ligne | Tool4Furry",
      "description": "Sélectionnez un extrait sur la forme d’onde, écoutez-le, ajustez les fondus et exportez dans un format pris en charge.",
      "h1": "Découpe audio",
      "intro": "Découpez un fichier audio à l’aide d’une forme d’onde interactive. Conservez les passages voulus, supprimez un passage indésirable, écoutez le résultat et exportez-le dans le format de votre choix.",
      "steps": [
        "Importer de l’audio : Choisissez ou laissez tomber un fichier audio local et attendez que sa forme d’onde apparaisse.",
        "Sélectionnez une plage : faites glisser les poignées de sélection ou saisissez les horaires de début et de fin précis. Choisissez de conserver ou de supprimer la plage sélectionnée.",
        "Prévisualisation et réglage : Auditionner l’audio modifié, zoomer dans la forme d’onde, la lecture en boucle et régler les fondus si nécessaire.",
        "Exporter l’audio : Choisissez un format de sortie et une qualité de codage, puis enregistrez le fichier audio traité."
      ],
      "limitations": [
        "Prend en charge les fichiers audio locaux jusqu’à 512 MiB sans limite de durée fixe de trois minutes. La capacité de traitement dépend de votre navigateur et de votre appareil.",
        "Prend en charge l’audio mono et stéréo qui peut être décodé par le navigateur et le moteur de traitement des médias.",
        "Prend en charge le maintien ou la suppression d’une seule sélection continue, d’une entrée de temps de précision de millisecondes et d’une fuite linéaire. L’édition multitrack n’est pas prise en charge.",
        "Prend en charge MP3, PCM16 WAV et FLAC, avec M4A/AAC et OGG/Opus disponibles lorsque le navigateur le prend en charge. Les formats disponibles dépendent de l’environnement d’exécution.",
        "Les exportations en mémoire ont un budget de 256 MiB. Les exportations plus importantes nécessitent une prise en charge du navigateur pour la rédaction directe de fichiers. Les encodeurs perdus peuvent entraîner des retards mineurs et un rembourrage.",
        "Le traitement audio s’exécute localement dans votre navigateur sans envoyer à un serveur ni conserver durablement l’audio source."
      ],
      "faq": [
        {
          "question": "Je peux couper l’audio plus de trois minutes ?",
          "answer": "- Oui, c’est vrai. L’outil utilise le décodage audio en morceaux sans limite fixe de trois minutes et accepte des fichiers jusqu’à 512 MiB. La capacité de traitement réelle dépend de votre appareil et du format audio."
        },
        {
          "question": "Quelle est la différence entre garder une sélection et l’enlever ?",
          "answer": "La conservation d’une sélection n’exporte que la gamme sélectionnée. La suppression d’une sélection supprime cette plage et rejoint l’audio restant dans son ordre original."
        },
        {
          "question": "La coupe réduit- elle la qualité de l’audio ?",
          "answer": "MP3, AAC et Opus utilisent le codage à perte. Le WAV et le FLAC évitent une compression de perte supplémentaire, mais la conversion à la profondeur des bits ou le reéchantillonnage nécessaire peuvent toujours modifier les échantillons originaux. La conservation octet par octet n’est pas garantie."
        },
        {
          "question": "Mes fichiers audio sont-ils envoyés à un serveur ?",
          "answer": "Non. La lecture de fichiers, la génération de formes d’onde, la lecture, le découpage et le codage ont lieu localement dans votre navigateur."
        }
      ]
    }
  },
  "batch-file-renamer": {
    "zh-Hant": {
      "title": "線上批次重新命名檔案 - 編號與即時預覽 | Tool4Furry",
      "description": "在瀏覽器本機批次重新命名檔案。直接設定統一名稱、開啟或關閉序號，即時預覽新檔名。支援自訂編號與連線符，打包為 ZIP 下載，無需上傳檔案。",
      "h1": "批次檔案重新命名",
      "intro": "輕鬆整理一批檔案的名稱。編輯統一名稱或序號，即時檢查結果，再打包下載。",
      "steps": [
        "**新增檔案：** 選擇或拖入需要整理的檔案，可一次新增多個，也可繼續追加。",
        "**設定名稱：** 在快速模式中填寫可選的統一名稱，按需要開啟或關閉序號。",
        "**預覽與調整：** 左側即時顯示新舊檔名；進階模式可調整起始編號、位數與連線符。",
        "**產生與下載：** 確認名稱無衝突後產生 ZIP，下載包含新檔名的檔案集合。"
      ],
      "limitations": [
        "支援批次處理不同類型的普通檔案，預設保留各檔案原始副檔名。",
        "統一名稱可以留空。開啟序號時可只使用編號；統一名稱和序號均關閉時保留原檔名。",
        "進階模式可設定起始序號、序號位數，以及連線符 -、_、空格或無連線符。",
        "目前最多處理 100 個檔案，單檔案最大 32 MiB、累計輸入最大 96 MiB；ZIP 產生仍受實際輸出容量及瀏覽器資源限制。",
        "無效、過長、違反檔名安全規則或重複的輸出名稱會阻止產生。不會靜默覆蓋檔案或自行修改使用者指定的命名規則。",
        "檔案處理均在瀏覽器本機完成。工具將檔案以新名稱打包為 ZIP 下載，不直接重新命名磁碟原檔案，也不會上傳或持久儲存使用者檔案。"
      ],
      "faq": [
        {
          "question": "可以直接批次修改電腦上的檔名嗎？",
          "answer": "目前工具不會直接修改本機磁碟上的檔案。它會按照預覽中的新名稱重新打包檔案，並提供 ZIP 下載。原檔案保持不變。"
        },
        {
          "question": "可以不填寫統一名稱，只新增序號嗎？",
          "answer": "可以。統一名稱留空且啟用編號時，檔案會產生類似 001.png、002.jpg 的名稱。如果統一名稱和編號都關閉，則保持原檔名。"
        },
        {
          "question": "為什麼有些檔案無法產生？",
          "answer": "輸出名稱可能包含無效字元、過長，或者多個檔案產生了相同名稱。工具會標出對應問題，使用者可以修改統一名稱或開啟編號後重試。"
        },
        {
          "question": "檔案會上傳到伺服器嗎？",
          "answer": "不會。檔案讀取、命名預覽及 ZIP 產生都在目前瀏覽器中完成，Tool4Furry 不會接收或持久儲存這些檔案。"
        }
      ]
    },
    "ja": {
      "title": "オンライン一括リネーム - 連番や共通名でまとめて変更 | Tool4Furry",
      "description": "複数ファイルに共通の名前や連番を付け、変更後の名前を確認して ZIP をダウンロードします。アップロードせずにブラウザー内で処理できます。",
      "h1": "ファイルの一括リネーム",
      "intro": "複数ファイルの名前をそろえます。共通の名前や連番の形式を指定し、変更後の名前を確認してまとめて保存できます。",
      "steps": [
        "**ファイルを追加** 名前を変更したいファイルを選択またはドロップします。 いつでもより多くのファイルを追加します。",
        "**お名前を選択してください** オプションの共有名を入力し、クイックモードでシーケンス番号を有効にまたは無効にします。",
        "**プレビューと精製** 新しいファイル名を即座に確認します。 開始番号、パディング、セパレータを調整するために、アドバンストモードを使用します。",
        "**作成とダウンロード** 競合をチェックし、 ZIP を作成し、新しい名前でファイルをダウンロードします。"
      ],
      "limitations": [
        "各元のファイルの拡張子を保存しながら、通常のファイルのバッチの名前を変更します。",
        "共有名は任意です。 数値化は単独で使用でき、両方のオプションを無効にすると元のファイル名が保存されます。",
        "高度なモードは、開始番号、番号のパディングとセパレータをサポートしています:ハイフン、アンダースコア、スペース、またはどれも。",
        "最大 100 ファイルがサポートされています。32 MiB per-file と 96 MiB 合計入力制限。 ZIP 出力は、実際の容量とブラウザのリソースにも含まれます。",
        "無効な、過度に長い、安全でない、または重複した出力ファイル名はエクスポートを防止します。 ファイルがサイレントに過度に過ぎず、または自動的に競合を解決するために名前を変更されていません。",
        "処理は、ブラウザでローカルに行われます。 ファイルは、ダウンロード可能なZIPで新しい名前の下にパッケージ化されます。 ディスク上の元のファイルは変更されず、アップロードまたは永続的に保存されません。"
      ],
      "faq": [
        {
          "question": "コンピュータ上でファイルを直接名前を変更しますか?",
          "answer": "いいえ。このツールは、新しい名前の下のファイルのコピーを含むZIPを作成します。元のファイルは変更されません。"
        },
        {
          "question": "お名前を入力せずに数字だけを使うことはできますか?",
          "answer": "はい。 共有名を空にし、番号が有効になっているままにして、次のような名前を作成してください。 001.png そして、 002.jpg. 両方のオプションを無効にすると、元のファイル名が保存されます。"
        },
        {
          "question": "ファイル名をエクスポートできないのはなぜですか?",
          "answer": "生成された名前は無効、長すぎる、または重複する可能性があります。 ハイライトされたコンフリクトを確認し、名前や番号設定を調整します。"
        },
        {
          "question": "アップロードしたファイルはありますか?",
          "answer": "いいえ。ファイルの読み込み、ファイル名のプレビュー、ZIP 作成はすべてブラウザでローカルに行われます。 Tool4Furry ファイルが受信または永続的に保存されません。"
        }
      ]
    },
    "ko": {
      "title": "온라인 일괄 파일 이름 바꾸기 및 미리보기 | Tool4Furry",
      "description": "공통 이름과 일련번호를 지정하고 결과를 미리 본 뒤 ZIP으로 다운로드하세요. 파일은 업로드하지 않습니다.",
      "h1": "일괄 파일 이름 바꾸기",
      "intro": "여러 파일에 일관된 이름을 붙이세요. 기본 이름과 번호 규칙을 설정하고 결과를 확인한 뒤 한꺼번에 다운로드합니다.",
      "steps": [
        "**파일 추가:** 이름을 바꿀 파일을 선택하거나 끌어 놓으세요. 언제든 파일을 더 넣을 수 있습니다.",
        "**이름 선택:** 빠른 모드에서 공통 이름을 입력하거나 일련번호 사용 여부를 설정하세요.",
        "**미리보기 및 수정:** 바뀐 이름을 확인하세요. 고급 모드에서는 시작 번호, 자릿수와 구분 문자를 지정할 수 있습니다.",
        "**만들기 및 다운로드:** 이름 충돌을 확인한 뒤 파일을 새 이름으로 묶은 ZIP을 저장하세요."
      ],
      "limitations": [
        "각 원본 파일 확장을 보존하면서 정규 파일의 배치를 이름을 변경합니다.",
        "공유된 이름은 선택 사항입니다. 번호는 혼자 사용할 수 있으며, 옵션 모두는 원래 파일 이름을 보존합니다.",
        "고급 모드는 시작 번호, 번호 패딩 및 분리기를 지원합니다: hyphen, underscore, 공간 또는 아무도.",
        "파일은 최대 100개, 파일당 32 MiB, 입력 전체 96 MiB까지 지원합니다. ZIP 출력 한도는 실제 처리 용량과 브라우저 리소스에도 영향을 받습니다.",
        "출력 파일명이 잘못되었거나 너무 길거나 안전하지 않거나 중복되면 내보낼 수 없습니다. 충돌을 해결하려고 파일을 자동으로 덮어쓰거나 이름을 바꾸지 않습니다.",
        "처리는 브라우저에서 로컬로 이동합니다. 파일은 다운로드 할 수있는 새로운 이름 아래 포장됩니다 ZIP ; 디스크의 원본 파일이 변경되지 않으며 아무것도 업로드되거나 영구적으로 저장되지 않습니다."
      ],
      "faq": [
        {
          "question": "내 기기에 있는 파일의 이름을 직접 바꾸나요?",
          "answer": "아니요. 도구는 새로운 이름 아래 파일 사본을 포함하는 ZIP를 만듭니다. 원본 파일은 변경되지 않습니다."
        },
        {
          "question": "이름 없이 숫자만 사용할 수 있나요?",
          "answer": "예. 공유 이름을 비우고 번호가 활성화되어 001. png 및 002. jpg와 같은 이름을 만들 수 있습니다. 두 옵션을 모두 비활성화하면 원본 파일 이름을 보존합니다."
        },
        {
          "question": "특정 파일명으로 내보낼 수 없는 이유는 무엇인가요?",
          "answer": "생성된 이름은 유효하지 않을 수 있습니다, 너무 오래 또는 복제. 강조 된 충돌을 검토하고 이름을 조정하거나 설정."
        },
        {
          "question": "파일이 서버로 업로드되나요?",
          "answer": "아니요. 파일 읽기, 파일명 미리보기와 ZIP 생성은 모두 브라우저에서 진행합니다. Tool4Furry는 파일을 받거나 영구 저장하지 않습니다."
        }
      ]
    },
    "es": {
      "title": "Renombrar archivos por lotes en línea – Cambiar nombres y descargar en ZIP | Tool4Furry",
      "description": "Previsualiza los nombres nuevos y descarga un ZIP con el contenido de los archivos intacto.",
      "h1": "Renombrar archivos por lotes",
      "intro": "Dar sus archivos nombres consistentes. Establezca un patrón opcional de nombre y numeración, previsualice los resultados y descarguelos juntos.",
      "steps": [
        "**Agregar archivos** Seleccione o suelte los archivos que desea renombrar. Agregue más archivos en cualquier momento.",
        "**Elija un nombre** Introduzca un nombre compartido opcional y active o desactive los números de secuencia en modo rápido.",
        "**Vista previa y refinada** Revise los nuevos nombres de archivo al instante. Utilice el modo Avanzado para ajustar el número de inicio, relleno y separador.",
        "**Crear y descargar** Compruebe los conflictos, crear un ZIP y descargar sus archivos con sus nuevos nombres."
      ],
      "limitations": [
        "Renombrar lotes de archivos ordinarios preservando cada extensión de archivo original.",
        "El nombre compartido es opcional. La numeración se puede utilizar solo, y desactivar ambas opciones conserva los nombres de archivo originales.",
        "El modo avanzado es compatible con un número de inicio, el número de relleno y separadores: hifeno, subrayado, espacio o ninguno.",
        "Se admiten hasta 100 archivos, con un 32 MiB per-file y 96 límite total de entrada MiB. ZIP salida también está sujeta a la capacidad real y los recursos del navegador.",
        "Los nombres de archivo de salida inválidos, excesivamente largos, inseguros o duplicados impiden la exportación. Los archivos no son silenciosamente sobrescritos o renombrados automáticamente para resolver conflictos.",
        "El procesamiento tiene lugar localmente en su navegador. Los archivos se empaquetan bajo sus nuevos nombres en un descargable ZIP; los archivos originales en disco no se cambian, y nada se carga o se almacena constantemente."
      ],
      "faq": [
        {
          "question": "¿Esto renombra archivos directamente en mi computadora?",
          "answer": "No. La herramienta crea un ZIP que contiene copias de sus archivos bajo sus nuevos nombres. Sus archivos originales permanecen inalterados."
        },
        {
          "question": "¿Puedo usar sólo números sin entrar en un nombre?",
          "answer": "Sí. Deje el nombre compartido vacío y siga numerando habilitado para crear nombres como 001.png y 002.jpg. Desactivar ambas opciones preserva los nombres de archivo originales."
        },
        {
          "question": "¿Por qué no puedo exportar algunos nombres de archivo?",
          "answer": "Un nombre generado puede ser inválido, demasiado largo o duplicado. Revise los conflictos destacados y ajuste su nombre o configuración de numeración."
        },
        {
          "question": "¿Están cargados mis archivos?",
          "answer": "No. Lectura de archivos, previsualizaciones de nombre de archivo y ZIP creación todo tiene lugar localmente en su navegador. Tool4Furry no recibe o almacena constantemente sus archivos."
        }
      ]
    },
    "pt-BR": {
      "title": "Renomear arquivos em lote online com numeração | Tool4Furry",
      "description": "Renomeie vários arquivos no navegador. Defina um nome comum opcional, use números em sequência, confira a prévia e baixe um ZIP sem enviar arquivos.",
      "h1": "Renomear arquivos em lote",
      "intro": "Padronize os nomes dos seus arquivos. Se quiser, defina um nome e um padrão de numeração, confira o resultado e baixe tudo junto.",
      "steps": [
        "**Adicionar arquivos** Selecione ou solte os arquivos que deseja renomear. Adicione mais arquivos a qualquer momento.",
        "**Escolha um nome** Introduza um nome compartilhado opcional e ativa ou desative os números de sequência no modo rápido.",
        "**Confira e ajuste.** Veja os novos nomes de arquivo na hora. No modo Avançado, ajuste o número inicial, os zeros à esquerda e o separador.",
        "**Criar e baixar** Verifique se há conflitos, crie um ZIP e baixe os seus arquivos com os seus novos nomes."
      ],
      "limitations": [
        "Renomear lotes de arquivos comuns, preservando cada extensão de arquivo original.",
        "O nome compartilhado é opcional. A numeração pode ser usada sozinha, e desativar ambas as opções preserva os nomes de arquivos originais.",
        "O modo avançado suporta um número de partida, um enchimento de números e separadores: hífen, underscore, espaço ou nenhum.",
        "Até 100 arquivos são suportados, com um limite de entrada total de 32 MiB por arquivo e 96 MiB. A saída ZIP também está sujeita a capacidade real e recursos do navegador.",
        "A exportação é interrompida quando os nomes gerados são inválidos, longos demais, inseguros ou duplicados. A ferramenta não sobrescreve arquivos nem renomeia itens automaticamente para resolver conflitos.",
        "O processamento ocorre no seu navegador. Os arquivos com os novos nomes são reunidos em um ZIP para download. Os originais permanecem intactos no disco. Os arquivos não são enviados a servidores nem armazenados de forma persistente."
      ],
      "faq": [
        {
          "question": "Este renome de arquivos diretamente no meu computador?",
          "answer": "Não. A ferramenta cria um ZIP com cópias dos seus arquivos usando os novos nomes. Os arquivos originais são preservados."
        },
        {
          "question": "Posso usar apenas números sem inserir um nome?",
          "answer": "Deixe o nome compartilhado vazio e mantenha a numeração habilitada para criar nomes como 001.png e 002.jpg. Desativar ambas as opções preserva os nomes de arquivos originais."
        },
        {
          "question": "Por que não posso exportar alguns nomes de arquivos?",
          "answer": "Um nome gerado pode ser inválido, longo demais ou duplicado. Confira os conflitos destacados e ajuste as opções de nome ou numeração."
        },
        {
          "question": "Os meus arquivos estão carregados?",
          "answer": "Não. A leitura dos arquivos, as prévias dos nomes e a criação do ZIP ocorrem localmente, no seu navegador. O Tool4Furry não recebe nem armazena seus arquivos de forma persistente."
        }
      ]
    },
    "de": {
      "title": "Dateien online stapelweise umbenennen und nummerieren | Tool4Furry",
      "description": "Gib mehreren Dateien einen gemeinsamen Namen und fortlaufende Nummern. Prüfe die Vorschau und lade sie ohne Upload als ZIP herunter.",
      "h1": "Dateien stapelweise umbenennen",
      "intro": "Benenne deine Dateien einheitlich. Lege bei Bedarf einen Namen und ein Nummerierungsmuster fest, prüfe das Ergebnis und speichere die Dateien zusammen.",
      "steps": [
        "**Dateien hinzufügen** Wähle Dateien aus oder ziehe sie zum Umbenennen in den Arbeitsbereich. Weitere Dateien kannst du jederzeit hinzufügen.",
        "**Namen festlegen** Gib im Schnellmodus bei Bedarf einen gemeinsamen Namen ein und schalte die Nummerierung ein oder aus.",
        "**Namen in der Vorschau prüfen** Prüfe die neuen Dateinamen. Im erweiterten Modus kannst du Startnummer, Stellenzahl und Trennzeichen einstellen.",
        "**Erstellen und herunterladen** Prüfe Namenskonflikte und speichere die Dateien mit den neuen Namen als ZIP."
      ],
      "limitations": [
        "Benennt gewöhnliche Dateien im Stapel um. Die ursprünglichen Dateiendungen bleiben erhalten.",
        "Der gemeinsame Name ist optional. Nummerierung funktioniert auch allein. Ohne Namen und ohne Nummerierung bleiben die ursprünglichen Dateinamen erhalten.",
        "Im erweiterten Modus kannst du Startnummer, führende Nullen und Trennzeichen einstellen. Zur Wahl stehen Bindestrich, Unterstrich, Leerzeichen oder kein Trennzeichen.",
        "Bis zu 100 Dateien, 32 MiB pro Datei und 96 MiB Eingabe insgesamt. Beim ZIP-Export gelten zusätzlich die tatsächlichen Browser- und Gerätegrenzen.",
        "Ungültige, zu lange, unsichere oder doppelte Ausgabedateinamen verhindern den Export. Dateien werden bei einem Konflikt weder überschrieben noch automatisch umbenannt.",
        "Die Verarbeitung läuft lokal im Browser. Das ZIP enthält Dateien mit den neuen Namen. Die Originale auf dem Gerät bleiben unverändert. Es findet kein Upload oder dauerhaftes Speichern statt."
      ],
      "faq": [
        {
          "question": "Werden die Dateien direkt auf meinem Gerät umbenannt?",
          "answer": "Das Tool erstellt ein ZIP mit Kopien der Dateien unter ihren neuen Namen. Die Originale bleiben unverändert."
        },
        {
          "question": "Kann ich nur eine Nummerierung ohne Namen verwenden?",
          "answer": "Ja. Lasse den gemeinsamen Namen leer und aktiviere die Nummerierung. So entstehen Namen wie 001.png und 002.jpg. Ohne beide Optionen bleiben die Dateinamen erhalten."
        },
        {
          "question": "Warum kann ich manche Dateinamen nicht exportieren?",
          "answer": "Ein erzeugter Name kann ungültig, zu lang oder doppelt sein. Prüfe markierte Konflikte und passe Namen oder Nummerierung an."
        },
        {
          "question": "Werden meine Dateien hochgeladen?",
          "answer": "Nein. Lesen, Vorschau und ZIP-Erstellung finden im Browser statt. Tool4Furry erhält die Dateien nicht und speichert sie nicht dauerhaft."
        }
      ]
    },
    "fr": {
      "title": "Renommer plusieurs fichiers en ligne, avec aperçu et numérotation | Tool4Furry",
      "description": "Préparez une règle de nommage, vérifiez les nouveaux noms et téléchargez une archive ZIP qui conserve les octets des fichiers d’origine.",
      "h1": "Renommage de fichiers par lot",
      "intro": "Donnez des noms cohérents à vos fichiers. Définissez un nom et une numérotation si nécessaire, prévisualisez le résultat et téléchargez les fichiers ensemble.",
      "steps": [
        "**Ajouter des fichiers** Sélectionnez ou supprimez les fichiers que vous souhaitez renommer. Ajoutez plus de fichiers à tout moment.",
        "**Choisissez un nom** Entrez un nom partagé en option et activez ou désactivez les numéros de séquence en mode rapide.",
        "**Prévisualisation et raffinage** Vérifiez instantanément les nouveaux noms de fichiers. Utilisez le mode Avancé pour régler le numéro de départ, le rembourrage et le séparateur.",
        "**Créer et télécharger** Vérifiez les conflits, créez un ZIP et téléchargez vos fichiers avec leurs nouveaux noms."
      ],
      "limitations": [
        "Renommer des lots de fichiers ordinaires tout en préservant chaque extension de fichier d’origine.",
        "Le nom commun est facultatif. La numérotation peut être utilisée seule, et la désactivation des deux options préserve les noms de fichiers originaux.",
        "Le mode avancé prend en charge un numéro de départ, un rembourrage de numéros et des séparateurs : hyphen, underscore, espace ou pas.",
        "Jusqu’à 100 fichiers sont pris en charge, avec une limite d’entrée totale de 32 MiB par fichier et de 96 MiB. La sortie ZIP est également soumise à la capacité réelle et aux ressources du navigateur.",
        "Les noms de fichiers de sortie invalides, trop longs, dangereux ou dupliqués empêchent l’exportation. Les fichiers ne sont pas écrasés ou renommés automatiquement pour résoudre les conflits.",
        "Le traitement a lieu localement dans votre navigateur. Les fichiers sont emballés sous leurs nouveaux noms dans un ZIP téléchargeable ; les fichiers originaux sur le disque sont inchangés, et aucun fichier n’est envoyé à un serveur ni conservé de façon permanente."
      ],
      "faq": [
        {
          "question": "Est-ce que ce renom est directement sur mon ordinateur ?",
          "answer": "Non, l’outil crée un ZIP contenant des copies de vos fichiers sous leurs nouveaux noms. Vos dossiers restent inchangés."
        },
        {
          "question": "Je peux utiliser seulement des chiffres sans entrer un nom ?",
          "answer": "- Oui, c’est vrai. Laissez le nom partagé vide et la numérotation activée pour créer des noms tels que 001.png et 002.jpg. La désactivation des deux options préserve les noms de fichiers originaux."
        },
        {
          "question": "Pourquoi je ne peux pas exporter des noms de fichiers ?",
          "answer": "Un nom généré peut être invalide, trop long ou dupliqué. Examinez les conflits mis en évidence et ajustez vos paramètres de nom ou de numérotation."
        },
        {
          "question": "Mes fichiers sont-ils envoyés à un serveur ?",
          "answer": "La lecture de fichiers, les prévisualisations de noms de fichiers et la création de ZIP ont tous lieu localement dans votre navigateur. Tool4Furry ne reçoit pas ou ne stocke pas constamment vos fichiers."
        }
      ]
    }
  },
  "code-image-generator": {
    "zh-Hant": {
      "title": "線上程式碼圖片產生器 - 語法上色與版面自訂 | Tool4Furry",
      "description": "將程式碼轉換為精美的分享圖片，支援多語言語法上色、藝術預設、程式設計字型、漸層與圖片背景、視窗裝飾及重點行標記，可匯出 PNG、JPEG、WebP 或 SVG。",
      "h1": "程式碼分享圖片",
      "intro": "為程式碼賦予更豐富的視覺表現。透過藝術預設、語法主題、程式設計字型和背景素材自由設計程式碼分享圖片，適用於技術部落格、開發筆記、專案介紹及社群媒體分享。",
      "steps": [
        "**輸入程式碼：** 貼上、編寫或匯入本機原始碼檔案，選擇對應的程式語言。",
        "**設計外觀：** 選擇藝術預設，調整語法主題、字型、視窗裝飾、背景與留白。",
        "**完善構圖：** 使用內建素材或本機圖片設定畫布及視窗背景，按需調整畫布尺寸、重點行和排版。",
        "**儲存作品：** 檢視最終圖片，選擇輸出格式及倍率，複製圖片或下載作品。"
      ],
      "limitations": [
        "支援 TypeScript、JavaScript、Go、Rust、Python、C++ 等 23 種語言的語法上色，以及純文字模式。工具不會執行輸入的程式碼。",
        "提供 8 套藝術預設、12 套語法主題、多種程式設計字型及視窗裝飾，背景、字型和排版可獨立調整。",
        "提供 23 張內建創意背景素材，也支援匯入 PNG、JPEG、WebP 和 AVIF 本機圖片。單張本機背景圖片上限為 24 MiB、2400 萬像素。",
        "支援 PNG、JPEG、WebP 及符合條件的 SVG 匯出。點陣圖支援 1× 至 4× 輸出，最大邊長為 8192px，最多 4000 萬像素。WebP 編碼與圖片複製取決於瀏覽器能力。",
        "SVG 使用內建字型及基本拉丁字元，圖片背景以點陣圖形式內嵌。包含中文、Emoji 或系統回退字型的作品建議使用 PNG 等點陣圖格式。",
        "原始碼檔案匯入上限為 12 MiB，語法上色及圖片產生具有獨立資源預算。程式碼和本機圖片均在瀏覽器內處理，不上傳或持久儲存。內建素材按需載入。"
      ],
      "faq": [
        {
          "question": "程式碼分享圖片支援哪些程式語言？",
          "answer": "支援 TypeScript、JavaScript、Go、Rust、Python、Java、C、C++、SQL、HTML、CSS 等常見語言，以及 JSON、YAML、Markdown 和純文字。"
        },
        {
          "question": "可以使用自己的背景圖片嗎？",
          "answer": "可以。畫布背景與程式碼視窗背景均支援內建素材或本機圖片，並可以獨立調整圖片適應方式、縮放和位置。視窗圖片還支援獨立透明度設定。"
        },
        {
          "question": "如何產生高畫質程式碼擷取畫面？",
          "answer": "選擇合適的畫布尺寸、字型與排版，並在匯出時使用 2×、3× 或 4× 點陣圖倍率。提高倍率可以增加輸出像素數量，但仍受圖片尺寸及裝置資源限制。"
        },
        {
          "question": "產生的程式碼圖片會上傳伺服器嗎？",
          "answer": "不會。語法上色、圖片構圖、渲染和匯出均在瀏覽器內完成。選擇內建素材時，瀏覽器僅載入相應的站點靜態圖片，不上傳使用者程式碼或本機圖片。"
        }
      ]
    },
    "ja": {
      "title": "コード画像作成ツール - 構文ハイライトと背景のカスタマイズ | Tool4Furry",
      "description": "構文ハイライト付きのコード画像を作成します。プリセット、フォント、背景、ウィンドウの外観、行の強調表示を調整し、PNG、JPEG、WebP、SVG で書き出せます。",
      "h1": "コード画像作成",
      "intro": "コードを見やすい画像に整えます。アートプリセット、構文テーマ、プログラミング用フォント、背景素材を選び、技術ブログ、開発メモ、プロジェクト紹介、SNS 用の画像を作成できます。",
      "steps": [
        "**コードを入力してください** ローカルソースファイルを貼り付け、書き込み、またはインポートし、プログラミング言語を選択します。",
        "**出現をカスタマイズして下さい** 芸術プリセットを選択し、構文のテーマ、フォント、ウィンドウスタイル、背景と間隔を調整します。",
        "**構成を精製して下さい** キャンバスとコードウィンドウの背景に、組み込みのアセットやローカル画像を使用します。必要に応じてキャンバスの寸法、ラインのハイライト、タイポグラフィを調整します。",
        "**アートワークを保存** 最終的な画像を確認し、エクスポート形式とスケールを選択し、アートワークをコピーまたはダウンロードします。"
      ],
      "limitations": [
        "TypeScript、JavaScript、Go、Rust、Python、C++ など 23 言語の構文ハイライトとプレーンテキストに対応しています。入力したコードは実行しません。",
        "8 種類のアートプリセット、12 種類の構文テーマ、複数のフォントとウィンドウスタイルを用意しています。背景、文字組み、レイアウトは個別に調整できます。",
        "23 点の背景素材のほか、手元の PNG、JPEG、WebP、AVIF を使えます。読み込む背景画像は 1 枚あたり 24 MiB、2,400 万画素までです。",
        "PNG、JPEG、WebP と、条件を満たす SVG を出力できます。ラスター出力は 1〜4 倍、長辺 8,192 ピクセル、4,000 万画素までです。WebP のエンコードと画像のクリップボードへの書き込みには、ブラウザーの対応が必要です。",
        "SVG の書き出しには同梱フォントと基本的なラテン文字が必要です。背景画像はラスター画像として埋め込みます。漢字、絵文字、システムのフォールバックフォントを使う場合は、PNG などのラスター形式をおすすめします。",
        "読み込めるソースファイルは 12 MiB までです。構文ハイライトと画像の描画には個別にリソースの上限があります。コードと手元の画像はブラウザー内で処理し、アップロードや永続的な保存は行いません。内蔵素材は選んだものを読み込みます。"
      ],
      "faq": [
        {
          "question": "どのプログラミング言語に対応していますか？",
          "answer": "TypeScript、JavaScript、Go、Rust、Python、Java、C、C++、SQL、HTML、CSS などに対応します。JSON、YAML、Markdown、プレーンテキストも使えます。"
        },
        {
          "question": "手元の画像を背景に使えますか？",
          "answer": "キャンバスとコードウィンドウには、それぞれ内蔵素材や手元の画像を使えます。画像の合わせ方、倍率、位置を個別に調整できます。ウィンドウ内の画像は不透明度も変更できます。"
        },
        {
          "question": "高解像度のコード画像を作るには？",
          "answer": "キャンバス寸法と文字の設定を調整し、ラスター出力の倍率を 2 倍、3 倍、4 倍から選んでください。倍率が高いほど解像度は上がりますが、画像サイズと端末の処理上限が適用されます。"
        },
        {
          "question": "コードや画像はサーバーにアップロードされますか？",
          "answer": "構文ハイライト、配置、描画、書き出しはブラウザー内で行います。内蔵素材を選ぶと対応する画像が読み込まれますが、入力したコードや手元の画像はアップロードしません。"
        }
      ]
    },
    "ko": {
      "title": "온라인 코드 이미지 생성기 · 구문 강조와 사용자 지정 배경 | Tool4Furry",
      "description": "구문 강조, 디자인 프리셋, 코드 글꼴, 배경, 창 스타일, 줄 강조를 적용한 코드 이미지를 PNG, JPEG, WebP 또는 SVG로 내보내세요.",
      "h1": "코드 이미지 생성기",
      "intro": "기술 블로그, 개발 노트, 프로젝트 소개나 SNS에 쓸 코드 이미지를 만드세요. 디자인 프리셋, 구문 테마, 글꼴과 배경을 취향에 맞게 설정할 수 있습니다.",
      "steps": [
        "**코드 입력:** 코드를 붙여 넣거나 직접 쓰거나 기기의 소스 파일을 가져온 뒤 프로그래밍 언어를 선택하세요.",
        "**모양 편집:** 디자인 프리셋을 고르고 구문 테마, 글꼴, 창 스타일, 배경과 여백을 조정하세요.",
        "**구성 조정:** 캔버스와 코드 창 배경에 기본 소재 또는 기기의 이미지를 사용할 수 있습니다. 크기, 줄 강조와 글꼴을 조정하세요.",
        "**이미지 저장:** 결과를 확인하고 형식과 배율을 정한 뒤 이미지를 복사하거나 다운로드하세요."
      ],
      "limitations": [
        "일반 텍스트와 TypeScript, JavaScript, Go, Rust, Python, C++ 등을 포함한 23개 프로그래밍 언어의 구문 강조를 지원합니다. 입력한 코드는 실행되지 않습니다.",
        "아트 프리셋 8개, 구문 강조 테마 12개와 여러 코드 글꼴 및 창 스타일을 제공합니다. 배경, 글꼴과 간격, 레이아웃은 각각 설정할 수 있습니다.",
        "23 창조적인 배경 자산을 포함하고 국부적으로 PNG, JPEG, WebP 및 AVIF 이미지를 지원합니다. 각 수입한 배경은 24 MiB와 24 megapixels로 제한됩니다.",
        "PNG, JPEG, WebP 및 조건에 맞는 SVG로 내보낼 수 있습니다. 래스터 이미지는 1배부터 4배까지 확대할 수 있으며 한 변 최대 8192픽셀, 전체 4,000만 픽셀로 제한합니다. WebP 인코딩과 클립보드에 이미지 복사는 브라우저 지원 여부에 따라 달라집니다.",
        "SVG를 내보내려면 기본 제공 글꼴과 기본 라틴 문자를 사용해야 합니다. 배경 이미지는 래스터 데이터로 포함됩니다. 한글, 한자, 이모지나 시스템 대체 글꼴을 사용했다면 PNG 등 래스터 형식을 사용하세요.",
        "소스 파일 가져 오기는 12 MiB로 제한됩니다. Syntax 강조 및 이미지 렌더링은 별도의 리소스 예산을 가지고 있습니다. 코드 및 로컬 이미지는 업로드 또는 영구 저장없이 브라우저에서 처리됩니다. 내장 자산은 수요에로드됩니다."
      ],
      "faq": [
        {
          "question": "어떤 프로그래밍 언어를 지원하나요?",
          "answer": "발전기는 TypeScript, JavaScript, Go, Rust, Python, Java, C, C++, SQL, HTML 및 CSS와 같은 일반적인 언어를 지원합니다. JSON, YAML, Markdown 및 일반 텍스트."
        },
        {
          "question": "직접 준비한 이미지를 배경에 사용할 수 있나요?",
          "answer": "그렇습니다. 화포와 부호 창 지원 둘 다 독립적인 이미지 이음쇠, 스케일링 및 포지셔닝과 더불어 자산 또는 국부적으로 이미지를 건축했습니다. 창 이미지에는 또한 조정가능한 불투명이 있습니다."
        },
        {
          "question": "고해상도 코드 이미지를 어떻게 만드나요?",
          "answer": "캔버스 크기와 글꼴, 간격을 정한 다음 래스터 내보내기에서 2배, 3배 또는 4배를 선택하세요. 배율이 높을수록 출력 해상도가 올라가며 이미지 크기와 기기 리소스 한도가 적용됩니다."
        },
        {
          "question": "코드 이미지가 서버로 업로드되나요?",
          "answer": "아니오. Syntax 강조, 구성, 렌더링 및 내보내기는 브라우저에서 로컬로 배치합니다. 내장 자산을 선택하면 코드를 업로드하거나 로컬 이미지없이 해당 정적 이미지를로드합니다."
        }
      ]
    },
    "es": {
      "title": "Generador de imágenes de código en línea – Capturas de código personalizadas | Tool4Furry",
      "description": "Diseña y exporta imágenes de código personalizadas y de alta resolución.",
      "h1": "Generador de imágenes de código",
      "intro": "Diseña imágenes de código para blogs técnicos, notas de desarrollo, presentaciones de proyectos y redes sociales. Combina estilos predefinidos, temas de sintaxis, tipografías para código y fondos creativos.",
      "steps": [
        "**Introduzca su código** Pruebe, escriba o importe un archivo de origen local y seleccione su lenguaje de programación.",
        "**Personalizar la apariencia** Elija un preset de arte y ajuste los temas de sintaxis, fuentes, estilos de ventana, fondos y espaciamiento.",
        "**Refinar la composición** Utilizar activos incorporados o imágenes locales para los fondos de ventana de lienzos y códigos. Ajuste las dimensiones de lienzo, los puntos de interés de la línea y la tipografía según sea necesario.",
        "**Guarda tus obras de arte** Revise la imagen final, elija un formato de exportación y escala, luego copiar o descargar su obra de arte."
      ],
      "limitations": [
        "Resalta la sintaxis de 23 lenguajes, incluidos TypeScript, JavaScript, Go, Rust, Python y C++. También admite texto plano. El código que introduces nunca se ejecuta.",
        "Incluye ocho diseños predefinidos, doce temas de sintaxis y varias tipografías para código y estilos de ventana. El fondo, la tipografía y la composición se ajustan por separado.",
        "Incluye 23 fondos creativos y admite imágenes locales PNG, JPEG, WebP y AVIF. Cada fondo importado admite hasta 24 MiB y 24 megapíxeles.",
        "Exporta a PNG, JPEG, WebP y SVG cuando procede. Las imágenes rasterizadas se pueden ampliar de 1× a 4×, hasta 8192 píxeles en el lado mayor y 40 megapíxeles. La codificación WebP y el acceso al portapapeles de imágenes dependen del navegador.",
        "La exportación a SVG requiere las tipografías incluidas y caracteres latinos básicos. Los fondos se incrustan como imágenes rasterizadas. Para diseños con caracteres chinos, emojis o tipografías de sustitución del sistema, se recomienda PNG u otro formato de mapa de bits.",
        "Los archivos de código importados admiten hasta 12 MiB. El resaltado de sintaxis y el renderizado tienen límites independientes. El código y las imágenes locales se procesan en tu navegador sin subirse ni guardarse de forma permanente. Los recursos incluidos se cargan según se necesitan."
      ],
      "faq": [
        {
          "question": "¿Qué lenguajes de programación son compatibles?",
          "answer": "Admite lenguajes de uso común como TypeScript, JavaScript, Go, Rust, Python, Java, C, C++, SQL, HTML y CSS, además de JSON, YAML, Markdown y texto plano."
        },
        {
          "question": "¿Puedo usar mis propias imágenes de fondo?",
          "answer": "Sí. Tanto el lienzo como el código de ventana soportan activos incorporados o imágenes locales, con fijación de imagen independiente, escalado y posicionamiento. Las imágenes de ventana también tienen opacidad ajustable."
        },
        {
          "question": "¿Cómo puedo crear capturas de pantalla de código de alta resolución?",
          "answer": "Elija las dimensiones, fuentes y tipografía adecuadas de tela, luego seleccione un 2 ×, 3 × o 4 × escala de exportación de mapas. Las escalas superiores aumentan la resolución de salida, sujeto al tamaño de la imagen y los límites de recursos del dispositivo."
        },
        {
          "question": "¿Mis imágenes de código son subidas a un servidor?",
          "answer": "No. Destacación sintaxis, composición, renderización y exportación tienen lugar localmente en su navegador. Seleccione un activo incorporado carga la imagen estática correspondiente sin subir su código o imágenes locales."
        }
      ]
    },
    "pt-BR": {
      "title": "Criar imagens de código personalizadas online | Tool4Furry",
      "description": "Transforme código em imagem com destaque de sintaxe, temas, fontes, fundos, estilos de janela e destaque por linha. Exporte PNG, JPEG, WebP ou SVG.",
      "h1": "Gerador de imagens de código",
      "intro": "Dê uma apresentação visual ao seu código. Crie imagens personalizadas com estilos, temas de sintaxe, fontes de programação e fundos criativos, para blogs, notas, apresentações de projetos e redes sociais.",
      "steps": [
        "**Digite o seu código.** Colar, escrever ou importar um arquivo fonte local e selecionar a sua linguagem de programação.",
        "**Personalizar a aparência** Escolha um pré-conjunto de arte e ajuste temas de sintaxe, fontes, estilos de janelas, fundos e espaçamento.",
        "**Refinar a composição** Use recursos incorporados ou imagens locais para os fundos da tela e da janela de código. Ajuste as dimensões da tela, os destaques das linhas e a tipografia conforme necessário.",
        "**Salva a tua arte.** Reveja a imagem final, escolha um formato de exportação e escala, depois copie ou baixe a sua obra de arte."
      ],
      "limitations": [
        "Oferece destaque de sintaxe para 23 linguagens, entre elas TypeScript, JavaScript, Go, Rust, Python e C++, além de texto simples. A ferramenta nunca executa o código inserido.",
        "Inclui oito predefinições visuais, doze temas de sintaxe, várias fontes para programação e estilos de janela. É possível personalizar o fundo, a tipografia e o layout de forma independente.",
        "Inclui 23 recursos de fundo criativo e suporta imagens locais PNG, JPEG, WebP e AVIF. Cada fundo importado é limitado a 24 MiB e 24 megapixels.",
        "Exporta em PNG, JPEG, WebP e em SVG nos casos compatíveis. Os formatos raster oferecem escala de 1× a 4×, com limite de 8.192 pixels por lado e 40 megapixels. A codificação WebP e a cópia de imagens para a área de transferência dependem do navegador.",
        "As exportações de SVG exigem fontes fechadas e caracteres latinos básicos. Os fundos de imagem são incorporados como conteúdo raster. PNG ou outros formatos raster são recomendados para obras de arte que contenham caracteres chineses, emoji ou fontes de fallback do sistema.",
        "Arquivos de código-fonte importados podem ter até 12 MiB. O destaque de sintaxe e a renderização têm limites próprios. O código e as imagens locais são processados no navegador, sem envio a servidores nem armazenamento persistente. Os recursos visuais incluídos são carregados sob demanda."
      ],
      "faq": [
        {
          "question": "Quais linguagens de programação são suportadas?",
          "answer": "O gerador suporta linguagens comuns como TypeScript, JavaScript, Go, Rust, Python, Java, C, C++, SQL, HTML e CSS, juntamente com JSON, YAML, Markdown e texto comum."
        },
        {
          "question": "Posso usar as minhas próprias imagens de fundo?",
          "answer": "Sim. Tanto a tela quanto a janela de código suportam ativos incorporados ou imagens locais, com montagem independente de imagens, escalagem e posicionamento."
        },
        {
          "question": "Como posso criar captura de tela de código de alta resolução?",
          "answer": "Escolha dimensões de tela, fontes e tipografia adequadas, em seguida, selecione uma escala de exportação de raster de 2×, 3× ou 4×. As escalas mais altas aumentam a resolução de saída, sujeita ao tamanho da imagem e aos limites de recursos do dispositivo."
        },
        {
          "question": "As minhas imagens de código estão carregadas num servidor?",
          "answer": "Não. O destaque de sintaxe, composição, renderização e exportação ocorrem localmente no seu navegador. Selecionar um ativo incorporado carrega a imagem estática correspondente sem carregar seu código ou imagens locais."
        }
      ]
    },
    "de": {
      "title": "Code-Bild-Generator – individuelle Code-Screenshots | Tool4Furry",
      "description": "Gestalte Code-Screenshots mit Syntaxhervorhebung, Designvorlagen, Schriftarten, Hintergründen, Fensterstilen und hervorgehobenen Zeilen. Exportiere PNG, JPEG, WebP oder SVG.",
      "h1": "Code-Bild-Generator",
      "intro": "Gestalte Code-Bilder für technische Blogs, Projektvorstellungen, Notizen und soziale Medien. Wähle Designvorlagen, Syntaxfarben, Schriftarten und kreative Hintergründe.",
      "steps": [
        "**Code eingeben** Füge Code ein, tippe ihn oder importiere eine lokale Quelldatei. Wähle die Programmiersprache.",
        "**Darstellung anpassen** Wähle eine Designvorlage und passe Syntaxfarben, Schriftarten, Fensterstil, Hintergründe und Abstände an.",
        "**Bildausschnitt gestalten** Verwende integrierte Motive oder lokale Bilder für Leinwand und Code-Fenster. Passe Leinwandgröße, Zeilenmarkierungen und Typografie an.",
        "**Code-Bild speichern** Prüfe das Ergebnis, wähle Exportformat und Skalierung und kopiere das Bild oder lade es herunter."
      ],
      "limitations": [
        "Hebt die Syntax für 23 Sprachen wie TypeScript, JavaScript, Go, Rust, Python und C++ hervor und unterstützt Klartext. Der eingegebene Code wird nicht ausgeführt.",
        "Enthält acht Designvorlagen, zwölf Syntax-Farbschemata, mehrere Code-Schriftarten und Fensterstile. Hintergründe, Typografie und Layout lassen sich separat einstellen.",
        "Enthält 23 Hintergrundmotive und erlaubt lokale PNG-, JPEG-, WebP- und AVIF-Dateien. Pro importiertem Hintergrund sind bis zu 24 MiB und 24 Megapixel möglich.",
        "Exportiert PNG, JPEG, WebP und geeignete SVG-Dateien. Rasterbilder lassen sich mit Faktor 1× bis 4× exportieren, bis 8.192 px pro Seite und 40 Megapixel. WebP und das Kopieren von Bildern hängen vom Browser ab.",
        "SVG benötigt mitgelieferte Schriftarten und lateinische Grundzeichen. Hintergrundbilder werden als Rastergrafik eingebettet. Verwende für chinesische Schriftzeichen, Emojis oder System-Ersatzschriftarten PNG oder ein anderes Rasterformat.",
        "Quelldateien dürfen bis 12 MiB groß sein. Für Syntaxhervorhebung und Bilddarstellung gelten separate Ressourcenlimits. Code und lokale Bilder bleiben ohne Upload oder dauerhafte Speicherung im Browser. Integrierte Motive werden bei Bedarf geladen."
      ],
      "faq": [
        {
          "question": "Welche Programmiersprachen werden unterstützt?",
          "answer": "Unter anderem TypeScript, JavaScript, Go, Rust, Python, Java, C, C++, SQL, HTML und CSS sowie JSON, YAML, Markdown und Klartext."
        },
        {
          "question": "Kann ich eigene Hintergrundbilder verwenden?",
          "answer": "Ja. Leinwand und Code-Fenster unterstützen integrierte Motive oder lokale Bilder. Passe Bildanpassung, Skalierung und Position unabhängig an. Für das Fensterbild lässt sich auch die Deckkraft einstellen."
        },
        {
          "question": "Wie erstelle ich hochauflösende Code-Screenshots?",
          "answer": "Wähle passende Leinwandmaße, Schrift und Typografie. Exportiere ein Rasterbild mit 2×, 3× oder 4×. Die Auflösung wächst im Rahmen der Bild- und Gerätelimits."
        },
        {
          "question": "Werden meine Code-Bilder auf einen Server hochgeladen?",
          "answer": "Nein. Syntaxhervorhebung, Gestaltung, Darstellung und Export laufen lokal im Browser. Bei Auswahl eines integrierten Motivs lädt der Browser das statische Bild, ohne Code oder lokale Bilder hochzuladen."
        }
      ]
    },
    "fr": {
      "title": "Créer des images de code personnalisées en ligne | Tool4Furry",
      "description": "Transformez un extrait de code en image. Ajustez la coloration, la typographie et l’arrière-plan, puis exportez votre composition.",
      "h1": "Images de code",
      "intro": "Mettez votre code en valeur avec des visuels personnalisables. Choisissez une composition, un thème de coloration, une police et un arrière-plan pour vos articles techniques, notes, présentations et publications.",
      "steps": [
        "**Entrez votre code** Collez, écrivez ou importez un fichier source local et sélectionnez son langage de programmation.",
        "**Personnaliser l’apparence** Choisissez une art prédéfinie et ajustez les thèmes de syntaxe, les polices, les styles de fenêtres, les arrière-plans et l’espacement.",
        "**Réfinition de la composition** Utilisez des actifs intégrés ou des images locales pour les arrière-plans des fenêtres de toile et de code. Ajustez les dimensions de la toile, les points forts des lignes et la typographie selon les besoins.",
        "**Gardez votre œuvre d’art** Revoir l’image finale, choisir un format d’exportation et l’échelle, puis copier ou télécharger votre œuvre d’art."
      ],
      "limitations": [
        "Prend en charge la mise en évidence de la syntaxe pour 23 langues, y compris TypeScript, JavaScript, Go, Rust, Python et C++, ainsi que du texte ordinaire. Le code soumis n’est jamais exécuté.",
        "Il comprend huit presets d’art, douze thèmes de syntaxe, plusieurs polices de codage et styles de fenêtre. Les arrière-plans, la typographie et la mise en page peuvent être personnalisés indépendamment.",
        "Il comprend 23 actifs d’arrière-plan créatifs et prend en charge des images locales PNG, JPEG, WebP et AVIF. Chaque arrière-plan importé est limité à 24 MiB et 24 mégapixels.",
        "Prend en charge les exportations PNG, JPEG, WebP et SVG éligibles. Les exportations de Raster prennent en charge une mise à l’échelle de 1× à 4×, avec une longueur maximale du bord de 8192 pixels et un budget de 40 mégapixels. Le codage WebP et l’accès au clipboard d’image dépendent des capacités du navigateur.",
        "Les exportations de SVG nécessitent des polices et des caractères latins de base regroupés. Les arrière-plans d’images sont intégrés comme contenu raster. PNG ou d’autres formats raster sont recommandés pour les œuvres d’art contenant des caractères chinois, des emojis ou des polices de retour du système.",
        "Les importations de fichiers sources sont limitées à 12 MiB. La mise en évidence de la syntaxe et le rendu d’images ont des budgets de ressources distincts. Le code et les images locales sont traités dans votre navigateur sans envoi à un serveur ni stockage permanent. Les actifs intégrés sont chargés sur demande."
      ],
      "faq": [
        {
          "question": "Quels langages de programmation sont pris en charge ?",
          "answer": "Le générateur prend en charge des langages communs tels que TypeScript, JavaScript, Go, Rust, Python, Java, C, C++, SQL, HTML et CSS, ainsi que JSON, YAML, Markdown et texte ordinaire."
        },
        {
          "question": "Je peux utiliser mes propres images de fond ?",
          "answer": "- Oui, c’est vrai. Les fenêtres de toile et de code prennent en charge les actifs intégrés ou les images locales, avec un ajustement, une mise à l’échelle et un positionnement indépendants des images. Les images de fenêtre ont également une opacité réglable."
        },
        {
          "question": "Comment puis-je créer des captures d’écran de code haute résolution ?",
          "answer": "Choisissez les dimensions de toile, les polices et la typographie appropriées, puis sélectionnez une échelle d’exportation raster 2×, 3× ou 4×. Des échelles plus élevées augmentent la résolution de sortie, sous réserve de la taille de l’image et des limites des ressources du dispositif."
        },
        {
          "question": "Mes images de code sont-elles envoyées à un serveur ?",
          "answer": "La mise en évidence, la composition, le rendu et l’exportation de la syntaxe ont lieu localement dans votre navigateur. La sélection d’un actif intégré charge l’image statique correspondante sans envoyer votre code à un serveur ou vos images locales."
        }
      ]
    }
  },
  "color-contrast": {
    "zh-Hant": {
      "title": "線上色彩轉換與對比檢查 - HEX、RGB、HSL 與 WCAG | Tool4Furry",
      "description": "線上轉換 HEX、RGB、HSL 顏色，即時檢測 WCAG 2.2 對比，預覽文字和 UI 配色，並獲取達到 AA 或 AAA 對比目標的顏色修正建議。",
      "h1": "色彩與對比",
      "intro": "探索前景色與背景色的搭配效果，即時轉換顏色格式、檢測文字與 UI 對比，並透過顏色修正改善配色的可讀性。",
      "steps": [
        "**選擇顏色：** 輸入 HEX、RGB 或 HSL 色值，也可以透過顏色選擇器設定前景色與背景色。",
        "**預覽配色：** 即時檢視標題、正文、按鈕及圖形效果，按需交換前景色與背景色。",
        "**檢查對比：** 檢視 WCAG 2.2 對普通文字、大號文字和必要圖形的對比檢測結果。",
        "**修正與複製：** 選擇目標對比，應用合適的顏色修正建議，並複製所需格式的色值。"
      ],
      "limitations": [
        "支援不透明 sRGB 顏色的 HEX、RGB 和 HSL 轉換，包括傳統逗號語法和現代 CSS 空格語法。",
        "顏色統一使用 8-bit sRGB 表示，不支援 Alpha 透明度、廣色域及複雜 CSS 顏色表示式。",
        "對比依據 WCAG 2.2 相對亮度公式計算，範圍為 1:1 至 21:1，檢測結果使用未經舍入的實際比值。",
        "大號文字通常指至少 24 CSS px 的常規文字，或約 18.67 CSS px 的粗體文字。非文字檢測針對有意義的 UI 元件及必要圖形，不代表完整頁面透過 WCAG。",
        "顏色修正沿固定 HSL 色相與飽和度的明度方向搜尋。部分顏色組合無法僅調整一側達到目標，需要同時調整兩種顏色或選擇其他目標。",
        "螢幕取色依賴瀏覽器對 EyeDropper API 的支援。顏色轉換、預覽和檢測均在瀏覽器本機完成，不上傳或持久儲存顏色資料。"
      ],
      "faq": [
        {
          "question": "HEX、RGB 和 HSL 有什麼區別？",
          "answer": "HEX 使用十六進位制表示顏色，RGB 使用紅、綠、藍三個通道，HSL 則使用色相、飽和度和明度描述顏色。三種格式可以表示同一種 sRGB 顏色。"
        },
        {
          "question": "WCAG AA 和 AAA 的對比要求是什麼？",
          "answer": "普通文字的 AA 最低對比為 4.5:1，AAA 為 7:1；大號文字分別為 3:1 和 4.5:1。需要識別的 UI 元件與必要圖形通常要求至少 3:1 的非文字對比。"
        },
        {
          "question": "如何改善對比不足的顏色組合？",
          "answer": "可以選擇 3:1、4.5:1 或 7:1 作為目標。工具會嘗試在保持另一種顏色不變的情況下調整前景色或背景色，並提供可以主動應用的建議。"
        },
        {
          "question": "對比透過是否代表整個網站符合 WCAG？",
          "answer": "不是。顏色對比只是無障礙設計的一部分。實際網站還需要考慮文字大小、字重、元件狀態、鍵盤操作、螢幕閱讀器等其他要求。"
        }
      ],
      "headings": {
        "steps": "使用步驟",
        "limitations": "支援格式與限制",
        "faq": "常見問題"
      }
    },
    "ja": {
      "title": "オンライン色変換・コントラスト確認 - HEX・RGB・HSL・WCAG | Tool4Furry",
      "description": "HEX、RGB、HSL を相互変換し、WCAG 2.2 のコントラスト比をチェックします。テキストや UI の配色をプレビューし、目標比率に近づける色を確認できます。",
      "h1": "色変換とコントラスト",
      "intro": "前景色と背景色の組み合わせを試し、色形式を変換してアクセシビリティのコントラスト比を確認します。読みやすさを高める色の調整案も表示します。",
      "headings": {
        "steps": "使い方",
        "limitations": "対応形式と制限",
        "faq": "よくある質問"
      },
      "steps": [
        "**色の選択** HEX、RGBまたはHSL値を入力するか、色ピッカーを使用してフォアグラウンドと背景色を設定してください。",
        "**デザインをプレビュー** 見出し、本文、ボタン、グラフィックが一緒に見える方法を参照してください。必要に応じてフォアグラウンドと背景色をスワップします。",
        "**コントラストをチェックする** レビュー WCAG 2.2 通常のテキスト、大きなテキストと重要なグラフィックのコントラスト結果.",
        "**調整とコピー** ターゲットのコントラスト比を選択し、適切なカラー提案を適用し、お好みの色フォーマットをコピーします。"
      ],
      "limitations": [
        "HEX、RGBとHSLの不透明なsRGB色をサポートし、従来のコンマ区切りとモダンなスペース分離CSSの構文を含みます。",
        "色は 8 -bit sRGB で表されます。アルファの透明物、広い全域色および複雑な CSS 色の表現は支えません。",
        "対照的な比率はWCAGに従います2.2の相対的な発光の方式および範囲1:1への21:1。 閾値チェックは、丸みのない値を使用します。",
        "大文字は通常、少なくとも24CSSピクセルまたは大胆なテキスト18.67CSSピクセルの規則的なテキストを意味します。 非テキストコントラストは、意味のあるUIコンポーネントと重要なグラフィックスに適用され、ウェブサイトのコンプライアンスを完了しません。",
        "色の提案はhueおよび飽和を固定保つ間HSLの明るさを調節します。あるターゲットは1色だけを変えることによって達できません。",
        "画面カラーピッキングは、EyeDropper APIのブラウザサポートに依存します。 色の変換、プレビュー、コントラストチェックは、アップロードや永続的なストレージなしでローカルで実行されます。"
      ],
      "faq": [
        {
          "question": "HEX、RGB、HSLの違いは何ですか?",
          "answer": "HEXは16進数の表記を使用して色を表します、 RGB 赤、緑、青のチャンネルを使用し、HSLは色合い、彩度、明度を記述します。すべての3つは同じsRGB色を表すことができます。"
        },
        {
          "question": "WCAG AAおよびAAAの対照の比率は要求しますか。",
          "answer": "通常のテキストはAAおよび7のための少なくとも4.5:1AAAのための1を要求します。大きいテキストは3を要求します:1および4.5:1それぞれ。必須のグラフィックおよび有意なUIの部品は一般に少なくとも3の非テキストの対照の比率を要求します:1。"
        },
        {
          "question": "不十分なコントラスト比を向上させるにはどうすればよいですか?",
          "answer": "3 : 1 , 4.5 : 1 または 7 : 1 。 このツールは、他の色を変更することなく、フォアグラウンドまたは背景のいずれかの調整を示唆しています。 あなたは直接適切な提案を適用することができます。"
        },
        {
          "question": "コントラストチェック保証WCAG準拠?",
          "answer": "いいえ。色のコントラストは、アクセシビリティの1つの側面だけです。フォントサイズ、フォント重量、コンポーネントの状態、キーボードの相互作用、スクリーンリーダーのサポート、およびその他の要件も考慮する必要があります。"
        }
      ]
    },
    "ko": {
      "title": "색상 대비 검사기 및 HEX·RGB·HSL 변환 | Tool4Furry",
      "description": "HEX, RGB, HSL 사이를 변환하고 WCAG 2.2 대비율을 확인하세요. 텍스트와 UI 색상을 미리 보고 목표 대비율을 충족하는 색상을 찾을 수 있습니다.",
      "h1": "색상 및 대비",
      "intro": "전경색과 배경색을 조합해 색상 형식을 바꾸고 접근성 대비를 검사하세요. 더 읽기 쉬운 디자인에 필요한 색상 조정값을 찾을 수 있습니다.",
      "headings": {
        "steps": "사용 방법",
        "limitations": "지원된 체재 & 제한",
        "faq": "제품 정보"
      },
      "steps": [
        "**색상 선택:** HEX, RGB, HSL 값을 입력하거나 색상 선택 도구에서 전경색과 배경색을 고르세요.",
        "**디자인 미리보기:** 제목, 본문, 버튼과 그래픽을 함께 살펴보고 필요하면 전경색과 배경색을 바꾸세요.",
        "**대비 확인:** 일반 텍스트, 큰 텍스트와 주요 그래픽에 대한 WCAG 2.2 대비 결과를 확인하세요.",
        "**조정 및 복사:** 목표 대비율을 선택해 적합한 추천 색상을 적용한 뒤 원하는 형식으로 복사하세요."
      ],
      "limitations": [
        "HEX, RGB 및 HSL의 opaque sRGB 색상을 지원하며 전통적인 comma-separated 및 현대 공간에 최적화 된 CSS 구문을 포함합니다.",
        "색상은 8 -bit sRGB로 표현됩니다. 알파 투명성, 넓은 감광 색상 및 복잡한 CSS 색상 표현은 지원되지 않습니다.",
        "대조 비율은 WCAG 2.2 관계되는 발광성 공식을 따르고 1에서 1에 범위: 21: 1. 임계값은 사용 unrounded 가치를 검사합니다.",
        "큰 텍스트는 일반적으로 24 CSS 픽셀 이상의 일반 글자 또는 약 18.67 CSS 픽셀 이상의 굵은 글자를 뜻합니다. 비텍스트 대비는 의미 있는 UI 요소와 필수 그래픽에 적용되며 웹사이트 전체의 접근성 준수 여부를 검사하지는 않습니다.",
        "추천 색상은 색조와 채도를 유지하면서 HSL 명도만 조절합니다. 한 색상만 바꿔서는 일부 목표 대비를 달성할 수 없습니다.",
        "화면 색상 선택은 EyeDropper API에 대한 브라우저 지원에 따라 다릅니다. 색상 변환, 미리보기 및 대조 검사는 업로드 또는 영구 저장없이 로컬로 실행됩니다."
      ],
      "faq": [
        {
          "question": "HEX, RGB, HSL은 어떻게 다른가요?",
          "answer": "HEX는 16 진수 표기를 사용하여 색상을 나타냅니다. RGB는 빨간색, 녹색 및 파란색 채널을 사용하고 HSL은 hue, 포화 및 가벼움을 설명합니다. 모든 세 가지는 동일한 sRGB 색상을 나타냅니다."
        },
        {
          "question": "WCAG AA와 AAA는 각각 어떤 명암비를 요구하나요?",
          "answer": "일반 텍스트는 적어도 필요 4.5 : 1 AA 및 7 : 1 AAA에 대한. 큰 텍스트는 3 : 1 및 4.5 : 1 각각. 필수 그래픽과 의미있는 UI 구성 요소는 일반적으로 적어도 3의 비 텍스트 대조 비율이 필요합니다. 1."
        },
        {
          "question": "명암비가 부족할 때 어떻게 개선하나요?",
          "answer": "3의 표적을 선택하십시오: 1, 4.5: 1 또는 7: 1. 공구는 다른 색깔을 바꾸지 않는 동안 전경 배경 또는 배경에 조정을 건의합니다. 당신은 직접 적당한 제안을 적용할 수 있습니다."
        },
        {
          "question": "대비 검사를 통과하면 WCAG 준수가 보장되나요?",
          "answer": "No. 색상 대비는 접근성의 한 가지 측면입니다. 글꼴 크기, 폰트 무게, 구성 요소 상태, 키보드 상호 작용, 화면 리더 지원 및 기타 요구 사항도 고려해야합니다."
        }
      ]
    },
    "es": {
      "title": "Color y contraste en línea – Comprobar la legibilidad de tus colores | Tool4Furry",
      "description": "Combina colores, comprueba su legibilidad y ajusta el contraste al instante.",
      "h1": "Color y contraste",
      "intro": "Explore las combinaciones de primer plano y color de fondo, convierta formatos de color, compruebe las tasas de contraste de accesibilidad y encuentre ajustes para diseños más legibles.",
      "headings": {
        "steps": "Cómo se usa",
        "limitations": "Compatibilidad y límites",
        "faq": "Preguntas frecuentes"
      },
      "steps": [
        "**Elija colores** Introduzca HEX, RGB o valores HSL, o utilice el selector de color para establecer colores de primer plano y fondo.",
        "**Previsualice su diseño** Vea cómo los encabezados, texto corporal, botones y gráficos se ven juntos. Trague el primer plano y colores de fondo cuando sea necesario.",
        "**Comprobar contraste** Revisión WCAG 2.2 resultados de contraste para texto normal, texto grande y gráficos esenciales.",
        "**Ajuste y copia** Seleccione una relación de contraste objetivo, aplique una sugerencia de color adecuada y copie su formato de color preferido."
      ],
      "limitations": [
        "Soporta colores opacos sRGB en HEX, RGB y HSL, incluyendo la sintaxis tradicional de CSS separada por coma y moderna.",
        "Los colores están representados en 8 -bit sRGB. La transparencia alfa, los colores de gama amplia y las expresiones complejas de color CSS no son compatibles.",
        "Los coeficientes de contraste siguen la fórmula relativa de luminancia WCAG 2.2 y varían de 1:1 a 21:1. Los controles de alcance utilizan valores no redondeados.",
        "El texto grande generalmente significa texto regular de al menos 24 píxeles CSS o texto audaz de aproximadamente 18.67 píxeles CSS. El contraste no-texto se aplica a componentes significativos de la UI y gráficos esenciales, no cumplimiento completo del sitio web.",
        "Sugerencias de color ajustan la ligereza HSL mientras mantienen fijada el casco y la saturación. Algunos objetivos no se pueden alcanzar cambiando sólo un color.",
        "La selección de colores de pantalla depende del soporte del navegador para la API de EyeDropper. Conversión de color, previsualizaciones y cheques de contraste funcionan localmente sin subidas o almacenamiento persistente."
      ],
      "faq": [
        {
          "question": "¿Cuál es la diferencia entre HEX, RGB y HSL?",
          "answer": "HEX representa colores usando notación hexadecimal, RGB utiliza canales rojos, verdes y azules, y HSL describe el hue, la saturación y la ligereza. Los tres pueden representar el mismo color del sRGB."
        },
        {
          "question": "¿Qué ratios de contraste son necesarias para WCAG AA y AAA?",
          "answer": "El texto normal requiere por lo menos 4.5:1 para AA y 7:1 para AAA. El texto grande requiere 3:1 y 4.5:1 respectivamente. Los gráficos esenciales y los componentes UI significativos generalmente requieren una relación de contraste no-texto de al menos 3:1."
        },
        {
          "question": "¿Cómo puedo mejorar una relación de contraste insuficiente?",
          "answer": "Elija un objetivo de 3:1, 4.5:1 o 7:1. La herramienta sugiere ajustes en el primer plano o fondo manteniendo el otro color sin cambios. Usted puede aplicar una sugerencia adecuada directamente."
        },
        {
          "question": "¿Pasa una garantía de verificación de contraste WCAG cumplimiento?",
          "answer": "No. El contraste de color es sólo un aspecto de la accesibilidad. El tamaño de la fuente, el peso de la fuente, los estados del componente, la interacción del teclado, el soporte del lector de pantalla y otros requisitos también deben ser considerados."
        }
      ]
    },
    "pt-BR": {
      "title": "Verificar contraste de cores e converter HEX, RGB e HSL | Tool4Furry",
      "description": "Converta cores HEX, RGB e HSL, confira os contrastes da WCAG 2.2 e simule cores em textos e interfaces. Encontre ajustes para o contraste desejado.",
      "h1": "Cor e contraste",
      "intro": "Explore combinações de cores de texto e fundo, converta formatos, confira proporções de contraste para acessibilidade e encontre ajustes para facilitar a leitura.",
      "headings": {
        "steps": "Como usar",
        "limitations": "Formatos e limitações",
        "faq": "Perguntas frequentes"
      },
      "steps": [
        "**Escolha cores** Digite valores HEX, RGB ou HSL, ou use o selector de cores para definir cores de primeiro plano e fundo.",
        "**Confira seu design.** Veja como títulos, texto, botões e elementos gráficos aparecem em conjunto. Se necessário, inverta as cores de primeiro plano e fundo.",
        "**Verificar o contraste** Revisar os resultados de contraste do WCAG 2.2 para o texto normal, o texto grande e os gráficos essenciais.",
        "**Ajustar e copiar** Selecione uma relação de contraste alvo, aplique uma sugestão de cor adequada e copie o formato de cor que preferir."
      ],
      "limitations": [
        "Suporta cores sRGB opacas em HEX, RGB e HSL, incluindo sintaxe CSS tradicional separada por vírgula e moderna separada por espaço.",
        "As cores são representadas em 8 bits sRGB. Transparência alfa, cores de gama larga e expressões de cores CSS complexas não são suportadas.",
        "As razões de contraste seguem a fórmula de luminância relativa da WCAG 2.2 e variam de 1:1 a 21:1. A verificação usa os valores sem arredondamento.",
        "O texto grande geralmente significa texto regular de pelo menos 24 pixels CSS ou texto em negrito de aproximadamente 18,67 pixels CSS. O contraste não-texto se aplica a componentes significativos da UI e gráficos essenciais, não a conformidade completa do site.",
        "As sugestões de cores ajustam a luminosidade em HSL e mantêm o matiz e a saturação. Em alguns casos, é preciso alterar as duas cores para atingir o contraste desejado.",
        "A escolha de cores da tela depende do suporte do navegador para a API EyeDropper. A conversão de cores, as previsões e as verificações de contraste são executadas localmente sem uploads ou armazenamento persistente."
      ],
      "faq": [
        {
          "question": "Qual é a diferença entre HEX, RGB e HSL?",
          "answer": "HEX representa a cor em notação hexadecimal, RGB usa os canais vermelho, verde e azul e HSL descreve matiz, saturação e luminosidade. Os três formatos podem representar a mesma cor sRGB."
        },
        {
          "question": "Quais são as proporções de contraste necessárias para a WCAG AA e AAA?",
          "answer": "O texto normal requer pelo menos 4,5:1 para AA e 7:1 para AAA. O texto grande requer 3:1 e 4,5:1 respectivamente. Os gráficos essenciais e os componentes significativos da UI geralmente exigem uma relação de contraste não-textual de pelo menos 3:1."
        },
        {
          "question": "Como posso melhorar uma relação de contraste insuficiente?",
          "answer": "Escolha uma meta de 3:1, 4,5:1 ou 7:1. A ferramenta sugere ajustes na cor de primeiro plano ou de fundo, mantendo a outra cor. Você pode aplicar uma sugestão diretamente."
        },
        {
          "question": "A aprovação de uma verificação de contraste garante o cumprimento do WCAG?",
          "answer": "Não. O contraste de cores é apenas um aspecto da acessibilidade. O tamanho da fonte, o peso da fonte, os estados dos componentes, a interação do teclado, o suporte ao leitor de tela e outros requisitos também devem ser considerados."
        }
      ]
    },
    "de": {
      "title": "Farbkontrast prüfen und HEX, RGB und HSL umrechnen | Tool4Furry",
      "description": "Wandle HEX, RGB und HSL ineinander um, prüfe Kontrastverhältnisse nach WCAG 2.2 und passe Text- und UI-Farben auf deinen Zielkontrast an.",
      "h1": "Farbe und Kontrast",
      "intro": "Probiere Vorder- und Hintergrundfarben aus, rechne Farbformate um und passe den Kontrast für besser lesbare Designs an.",
      "headings": {
        "steps": "So funktioniert’s",
        "limitations": "Unterstützte Formate und Grenzen",
        "faq": "Häufige Fragen"
      },
      "steps": [
        "**Farben auswählen** Gib HEX-, RGB- oder HSL-Werte ein oder verwende die Farbauswahl für Vorder- und Hintergrund.",
        "**Design prüfen** Sieh in der Vorschau, wie Überschriften, Fließtext, Schaltflächen und Grafiken zusammenwirken. Tausche bei Bedarf Vorder- und Hintergrund.",
        "**Kontrast prüfen** Prüfe die Ergebnisse nach WCAG 2.2 für normalen Text, großen Text und wichtige Grafiken.",
        "**Anpassen und kopieren** Lege einen Zielkontrast fest, übernimm einen passenden Vorschlag und kopiere das gewünschte Farbformat."
      ],
      "limitations": [
        "Unterstützt deckende sRGB-Farben in HEX, RGB und HSL. Sowohl die herkömmliche CSS-Syntax mit Kommas als auch die moderne mit Leerzeichen ist möglich.",
        "Farben werden in 8-Bit-sRGB dargestellt. Transparenz, größere Farbräume und komplexe CSS-Farbausdrücke werden nicht unterstützt.",
        "Das Kontrastverhältnis basiert auf der relativen Luminanz nach WCAG 2.2 und reicht von 1:1 bis 21:1. Die Grenzwerte werden mit ungerundeten Werten geprüft.",
        "Großer Text bedeutet im Allgemeinen mindestens 24 CSS-Pixel bei normaler Schriftstärke oder rund 18,67 CSS-Pixel bei Fettschrift. Der Nicht-Text-Kontrast betrifft wichtige Bedienelemente und Grafiken. Er bewertet nicht die gesamte Website.",
        "Farbvorschläge ändern die HSL-Helligkeit und behalten Farbton und Sättigung bei. Manche Ziele lassen sich mit der Änderung nur einer Farbe nicht erreichen.",
        "Die Bildschirmfarbauswahl erfordert Unterstützung für die EyeDropper-API. Farbumrechnung, Vorschau und Kontrastprüfung laufen lokal ohne Upload oder dauerhafte Speicherung."
      ],
      "faq": [
        {
          "question": "Worin unterscheiden sich HEX, RGB und HSL?",
          "answer": "HEX verwendet Hexadezimalzahlen, RGB die Rot-, Grün- und Blaukanäle. HSL beschreibt Farbton, Sättigung und Helligkeit. Alle drei können dieselbe sRGB-Farbe darstellen."
        },
        {
          "question": "Welche Kontrastverhältnisse setzen WCAG AA und AAA voraus?",
          "answer": "Normaler Text benötigt mindestens 4,5:1 für AA und 7:1 für AAA. Großer Text benötigt 3:1 beziehungsweise 4,5:1. Für wichtige Grafiken und Bedienelemente sind in der Regel mindestens 3:1 erforderlich."
        },
        {
          "question": "Wie verbessere ich einen zu geringen Kontrast?",
          "answer": "Wähle 3:1, 4,5:1 oder 7:1 als Zielwert. Das Tool macht getrennte Vorschläge für Vorder- oder Hintergrund und behält dabei die jeweils andere Farbe bei. Übernimm einen passenden Vorschlag direkt."
        },
        {
          "question": "Genügt eine bestandene Kontrastprüfung für WCAG-Konformität?",
          "answer": "Nein. Farbkontrast ist ein Teil der Barrierefreiheit. Schriftgröße, Schriftstärke, Zustände der Bedienelemente, Tastaturbedienung, Screenreader-Unterstützung und weitere Anforderungen zählen ebenfalls."
        }
      ]
    },
    "fr": {
      "title": "Vérifier le contraste des couleurs et convertir HEX, RGB et HSL | Tool4Furry",
      "description": "Comparez la lisibilité de deux couleurs, vérifiez leur rapport de contraste et convertissez leurs valeurs entre HEX, RGB et HSL.",
      "h1": "Contraste des couleurs",
      "intro": "Explorez les associations de couleurs de premier plan et d’arrière-plan, changez de format, calculez le rapport de contraste et trouvez des ajustements pour une meilleure lisibilité.",
      "headings": {
        "steps": "Mode d’emploi",
        "limitations": "Formats pris en charge et limites",
        "faq": "Questions fréquentes"
      },
      "steps": [
        "**Choisissez les couleurs** Entrez les valeurs HEX, RGB ou HSL, ou utilisez le sélecteur de couleurs pour définir les couleurs de premier plan et de fond.",
        "**Prévisualisez votre conception** Voir comment les titres, le texte du corps, les boutons et les graphismes se combinent. Changez les couleurs de l’arrière-plan et de l’arrière-plan si nécessaire.",
        "**Vérifiez le contraste** Examen des résultats de contraste WCAG 2.2 pour le texte normal, le texte grand et les graphiques essentiels.",
        "**Ajuster et copier** Sélectionnez un rapport de contraste cible, appliquez une suggestion de couleur appropriée et copiez le format de couleur que vous préférez."
      ],
      "limitations": [
        "Prend en charge les couleurs opaques sRGB en HEX, RGB et HSL, y compris la syntaxe CSS traditionnelle séparée par la virgule et la syntaxe CSS moderne séparée par l’espace.",
        "Les couleurs sont représentées en sRGB à 8 bits. La transparence alpha, les couleurs à large gamme et les expressions de couleurs CSS complexes ne sont pas prises en charge.",
        "Les rapports de contraste suivent la formule de luminance relative WCAG 2.2 et vont de 1:1 à 21:1. Les contrôles de seuils utilisent des valeurs non arrondieuses.",
        "Le texte grand signifie généralement le texte ordinaire d’au moins 24 pixels CSS ou le texte gras d’environ 18,67 pixels CSS. Le contraste non textuel s’applique aux composants significatifs de l’interface utilisateur et aux graphiques essentiels, pas à la conformité complète du site Web.",
        "Les suggestions de couleur ajustent la légèreté du HSL tout en conservant la teinte et la saturation fixes. Certaines cibles ne peuvent pas être atteintes en changeant une seule couleur.",
        "La sélection des couleurs de l’écran dépend du support du navigateur pour l’API EyeDropper. La conversion des couleurs, les prévisualisations et les contrôles de contraste s’exécutent localement sans envoi à un serveur ni stockage permanent."
      ],
      "faq": [
        {
          "question": "Quelle est la différence entre HEX, RGB et HSL ?",
          "answer": "HEX représente les couleurs en utilisant la notation hexadécimale, RGB utilise les canaux rouge, vert et bleu, et HSL décrit la teinte, la saturation et la légèreté. Les trois peuvent représenter la même couleur sRGB."
        },
        {
          "question": "Quels sont les rapports de contraste requis pour les WCAG AA et AAA ?",
          "answer": "Le texte normal exige au moins 4,5:1 pour AA et 7:1 pour AAA. Le texte grand nécessite respectivement 3:1 et 4,5:1. Les graphiques essentiels et les composants significatifs de l’interface utilisateur nécessitent généralement un rapport de contraste non textuel d’au moins 3:1."
        },
        {
          "question": "Comment améliorer un rapport de contraste insuffisant ?",
          "answer": "Choisissez une cible de 3:1, 4,5:1 ou 7:1. L’outil suggère des ajustements au premier plan ou à l’arrière-plan tout en conservant l’autre couleur inchangée. Vous pouvez appliquer directement une suggestion appropriée."
        },
        {
          "question": "La réussite d’une vérification des contrastes garantit-elle la conformité à la WCAG ?",
          "answer": "Le contraste des couleurs n’est qu’un aspect de l’accessibilité. La taille de la police, le poids de la police, l’état des composants, l’interaction du clavier, la prise en charge du lecteur d’écran et d’autres exigences doivent également être prises en compte."
        }
      ]
    }
  },
  "comic-page-organizer": {
    "zh-Hant": {
      "title": "漫畫頁面整理工具 - 圖片排序與 ZIP、CBZ、PDF 匯出 | Tool4Furry",
      "description": "在瀏覽器本機整理漫畫頁與連續插畫。支援拖曳排序、自訂頁面命名、可選統一圖片格式和品質設定，匯出 ZIP、CBZ 或 PDF。",
      "h1": "漫畫頁面整理",
      "intro": "排好漫畫與插畫的順序，按需要打包歸檔或儲存為 PDF。",
      "steps": [
        "**新增圖片：** 選擇多張圖片或資料夾，工具會按檔名自然排序。",
        "**整理頁面：** 在圖庫中拖曳圖片調整順序，逐頁預覽或多選刪除；重設排序可按檔名與相對路徑重新排列。",
        "**設定與匯出：** 選擇 ZIP、CBZ 或 PDF。ZIP/CBZ 可自訂頁面名字首、保留原格式或統一圖片格式，再打包下載。"
      ],
      "limitations": [
        "支援 PNG、JPEG、WebP 和部分靜態 AVIF 輸入。ZIP/CBZ 預設保留原始位元組，不清理來源中繼資料；主動選擇統一格式後才重新編碼，品質設定僅適用於 JPEG、WebP 和 AVIF。AVIF 輸出受裝置與尺寸限制，部分 CBZ 閱讀器不支援 WebP 或 AVIF。",
        "PDF 使用獨立匯出管線與資源預算，按圖片比例產生頁面，不應用歸檔命名字首、統一圖片格式或品質設定；部分來源格式需要轉換。格式轉換和 PDF 都不能保證移除全部隱私資訊。",
        "使用者檔案只在目前瀏覽器本機處理，不上傳至 Tool4Furry 服務端。支援大量頁面，但檔案數量、大小、解析度及匯出容量受裝置、瀏覽器和匯出模式限制；較大 ZIP/CBZ 需要瀏覽器支援直接儲存檔案。"
      ],
      "faq": [
        {
          "question": "整理頁面會降低圖片品質嗎？",
          "answer": "ZIP/CBZ 預設保持原格式，原始圖片位元組完全不變。選擇統一格式後會重新編碼，適用的有損格式可調整品質，檔案也可能變大。PDF 有獨立的圖片內嵌處理，不承諾所有格式零重編碼。"
        },
        {
          "question": "歸檔首頁和頁面檔名如何決定？",
          "answer": "目前圖庫中的第一張有效圖片就是首頁，匯出順序與圖庫一致。ZIP/CBZ 預設產生 page-001 等零填充檔名，也可以自訂安全的中英文字首；PDF 不使用這些檔名設定。"
        },
        {
          "question": "ZIP、CBZ 和 PDF 有什麼區別？",
          "answer": "ZIP 是有序圖片歸檔；CBZ 使用同樣的標準 ZIP 容器，適合支援對應圖片格式的漫畫閱讀器。PDF 將每張圖片排成獨立頁面，便於直接閱讀，使用單獨的處理限制。"
        },
        {
          "question": "圖片會上傳或自動清理隱私資訊嗎？",
          "answer": "圖片不會上傳至 Tool4Furry 服務端，原始檔案不會被修改。保持原格式的歸檔會保留來源中繼資料；選擇格式轉換或 PDF 也不能保證清除全部隱私資訊，請在分享前檢查檔案與畫面內容。"
        }
      ],
      "headings": {
        "steps": "使用步驟",
        "limitations": "支援格式與限制",
        "faq": "常見問題"
      }
    },
    "ja": {
      "title": "漫画ページ整理ツール - 画像の並べ替えと ZIP・CBZ・PDF 出力 | Tool4Furry",
      "description": "漫画のページ画像をブラウザーで並べ替え、ファイル名を調整します。必要に応じて画像形式や品質を変更し、ZIP、CBZ、PDF で保存できます。",
      "h1": "漫画ページ整理",
      "intro": "漫画やイラストを好きな順に並べ、画像アーカイブまたは PDF にまとめます。",
      "headings": {
        "steps": "使い方",
        "limitations": "対応形式と制限",
        "faq": "よくある質問"
      },
      "steps": [
        "**画像の追加** 複数の画像またはフォルダを選択します。ファイル名でファイルが自然にソートされます。",
        "**ページを整理する** 画像をドラッグして並べ替え、個々のページをプレビューしたり、選択を削除したりします。注文をリセットすると、現在のすべてのファイル名と相対パスが再びソートされます。",
        "**セットアップとエクスポート** ZIP、CBZ または PDF を選択してください。ZIP /CBZ は、ページの名前の接頭辞をカスタマイズし、元のフォーマットを維持したり、ダウンロードする前に画像を変換します。"
      ],
      "limitations": [
        "サポート PNG, JPEG, WebP および選択された静的 AVIF 入力。 ZIP/CBZはデフォルトでソースメタデータを除去することなく元のバイトを維持します。 均一なフォーマットを選択すると、画像は再エンコードされます。 品質は適用されます JPEG, WebP そして、 AVIF. . AVIF 出力には、サポートされているデバイスと寸法が必要です。一部のCBZリーダーはサポートしていません WebP または AVIF. .",
        "PDF は、別々のエクスポートパイプラインとリソースの予算を使用しており、ページはイメージアスペクト比にサイズされます。 アーカイブプレフィックス、均一な画像フォーマット、品質設定は適用されません。ソース形式には変換が必要です。すべてのプライベート情報の削除を保証することができますフォーマット変換またはPDF。",
        "ファイルをアップロードせずに現在のブラウザでローカルに処理されますTool4Furry。 大きなページコレクションは、ファイルカウント、サイズ、解像度、および出力容量のデバイス、ブラウザ、およびエクスポートモード制限内でサポートされています。 より大きいZIP/CBZアーカイブは、直接ファイル保存サポートが必要です。"
      ],
      "faq": [
        {
          "question": "組織化はイメージの質を低下させますか。",
          "answer": "ZIP /CBZは元のフォーマットを維持し、デフォルトですべての元のバイトを保存します。 均一なフォーマットを選択すると、イメージを再エンコードします。 該当する損失フォーマットは品質設定を提供し、ファイルが大きくなる可能性があります。 PDF独自の画像の埋め込みプロセスを使用し、すべてのフォーマットに対するゼロ再エンコーディングを保証するものではありません。"
        },
        {
          "question": "最初のページとファイル名はどのように選択されますか?",
          "answer": "ギャラリーの最初の有効な画像は最初のページになり、エクスポートはギャラリーの注文に従います。 ZIP /CBZは、オプションの安全なカスタムプレフィックスで、ページ-001などのゼロパッド付きファイル名を使用します。 PDF これらのファイル名設定を使用しません。"
        },
        {
          "question": "ZIP、CBZとPDFの違いは何ですか?",
          "answer": "ZIP は、注文した画像アーカイブです。 CBZは、同規格ZIP 含まれた画像フォーマットをサポートするコミックリーダー用のコンテナを使用します。 PDF 各画像を別のページに配置し、独自の処理限界を持っています。"
        },
        {
          "question": "アップロードされた画像や、プライベートな情報は自動的に削除されますか?",
          "answer": "画像はTool4Furryにアップロードされず、元のファイルは変更されません。 元の形式アーカイブはソースメタデータを保持します。 フォーマット変換とPDFは、すべての個人情報を削除する保証はできませんので、共有する前にファイルとその可視コンテンツの両方をチェックしてください。"
        }
      ]
    },
    "ko": {
      "title": "만화 페이지 정리 및 ZIP·CBZ·PDF 내보내기 | Tool4Furry",
      "description": "브라우저에서 만화 페이지의 순서와 이름을 정하고 필요하면 형식과 품질을 조정하세요. ZIP, CBZ 또는 PDF로 내보낼 수 있습니다.",
      "h1": "만화 페이지 정리",
      "intro": "만화 페이지와 일러스트를 정렬하고 이미지 압축 파일 또는 PDF로 저장하세요.",
      "headings": {
        "steps": "사용 방법",
        "limitations": "지원된 체재 & 제한",
        "faq": "자주 묻는 질문"
      },
      "steps": [
        "**이미지 추가:** 이미지 여러 장이나 폴더를 선택하세요. 파일 이름을 자연 정렬합니다.",
        "**페이지 정리:** 이미지를 드래그해 순서를 바꾸고 페이지를 미리 보거나 제거하세요. 순서 재설정은 현재 파일 이름과 상대 경로를 다시 정렬합니다.",
        "**설정 및 내보내기:** ZIP, CBZ 또는 PDF를 선택하세요. ZIP 또는 CBZ에서는 페이지 이름의 접두어와 원본 유지 또는 변환 여부를 정할 수 있습니다."
      ],
      "limitations": [
        "PNG, JPEG, WebP 및 지원되는 정적 AVIF 이미지를 처리할 수 있습니다. ZIP/CBZ는 기본적으로 메타데이터를 제거하지 않고 원본 바이트를 그대로 보존합니다. 통일된 형식을 선택하면 다시 인코딩합니다. 품질 설정은 JPEG, WebP, AVIF에 적용합니다. AVIF 출력에는 지원되는 기기와 출력 크기가 필요하며 일부 CBZ 뷰어는 WebP나 AVIF를 열 수 없습니다.",
        "PDF는 별도의 내보내기 처리와 리소스 한도를 사용하며, 이미지 비율에 맞춰 페이지 크기를 정합니다. 압축 파일명 접두사, 형식 통일과 품질 설정은 적용되지 않습니다. 일부 원본 형식은 변환이 필요합니다. 형식 변환이나 PDF 출력으로 모든 개인정보를 제거할 수 있다고 보장하지 않습니다.",
        "파일은 현재 브라우저에서만 처리하고 Tool4Furry로 업로드하지 않습니다. 많은 페이지를 처리할 때는 기기, 브라우저와 내보내기 모드에 따른 파일 수, 파일 크기, 해상도 및 출력 한도가 적용됩니다. 더 큰 ZIP과 CBZ를 내보내려면 브라우저가 직접 파일 저장을 지원해야 합니다."
      ],
      "faq": [
        {
          "question": "페이지를 정리하면 이미지 품질이 낮아지나요?",
          "answer": "ZIP/CBZ는 기본적으로 원래 형식과 모든 원본 바이트를 유지합니다. 형식을 통일하면 이미지를 다시 인코딩하며, 해당 손실 형식은 품질을 설정할 수 있고 파일이 커질 수 있습니다. PDF는 별도의 이미지 삽입 방식을 사용하므로 형식에 따라 재인코딩할 수 있습니다."
        },
        {
          "question": "첫 페이지와 파일명은 어떻게 정해지나요?",
          "answer": "갤러리의 첫 번째 유효한 이미지가 첫 페이지가 되며 갤러리 순서대로 내보냅니다. ZIP/CBZ 파일명에는 기본적으로 page-001처럼 0으로 채운 번호를 사용하며 안전한 접두사를 입력할 수 있습니다. PDF에는 이 파일명 설정을 적용하지 않습니다."
        },
        {
          "question": "ZIP, CBZ, PDF의 차이는 무엇인가요?",
          "answer": "ZIP은 순서가 지정된 이미지를 담는 압축 파일입니다. CBZ는 동일한 표준 ZIP 컨테이너를 사용하며 해당 이미지 형식을 지원하는 만화 뷰어에서 열 수 있습니다. PDF는 이미지를 한 장씩 별도 페이지에 넣으며 고유한 처리 한도가 있습니다."
        },
        {
          "question": "이미지가 업로드되거나 개인정보가 자동으로 지워지나요?",
          "answer": "이미지를 Tool4Furry에 업로드하지 않으며 원본 파일은 그대로 유지합니다. 원본 형식의 압축 파일에는 원본의 메타데이터가 남습니다. 형식 변환과 PDF로도 모든 개인정보를 제거할 수는 없으므로 공유 전에 파일과 이미지에 보이는 내용을 확인하세요."
        }
      ]
    },
    "es": {
      "title": "Organizador de páginas de cómic en línea – Exportar a ZIP, CBZ o PDF | Tool4Furry",
      "description": "Ordena páginas de cómic y exporta el resultado a ZIP, CBZ o PDF.",
      "h1": "Organizador de páginas de cómic",
      "intro": "Arregla tus páginas cómicas e ilustraciones, y luego guarda un archivo de imagen o un PDF.",
      "headings": {
        "steps": "Cómo se usa",
        "limitations": "Compatibilidad y límites",
        "faq": "Preguntas frecuentes"
      },
      "steps": [
        "**Agregar imágenes** Elija múltiples imágenes o una carpeta. Los archivos están ordenados naturalmente por nombre.",
        "**Arreglar las páginas** Arrastre imágenes para reordenarlos, previsualice páginas individuales o retire una selección. Reset Order orden clasifica todos los nombres de archivo actuales y caminos relativos de nuevo.",
        "**Configuración y exportación** Elija ZIP, CBZ o PDF. Para ZIP /CBZ, personalizar el nombre de la página prefijo y mantener formatos originales o convertir imágenes antes de descargar."
      ],
      "limitations": [
        "Apoyos PNG, JPEG, WebP y la estática seleccionada AVIF entradas. ZIP/CBZ mantiene los bytes originales sin eliminar los metadatos fuente por defecto; las imágenes se recodifican sólo cuando usted elige un formato uniforme. JPEG, WebP y AVIF. AVIF la salida requiere un dispositivo y dimensiones compatibles; algunos lectores de CBZ no admiten WebP o AVIF.",
        "PDF utiliza un oleoducto de exportación separado y presupuesto de recursos, con páginas tamaño a la relación de aspecto de imagen. No se aplican prefijos de archivo, formatos de imagen uniformes y ajustes de calidad. Algunos formatos fuente requieren conversión. Ni conversión de formato ni PDF pueden garantizar la eliminación de toda la información privada.",
        "Sus archivos se procesan localmente en el navegador actual sin subirlos a ellos Tool4Furry. Grandes colecciones de página se admiten dentro de los límites de dispositivo, navegador y movimiento de exportación en el recuento de archivos, tamaño, resolución y capacidad de salida. ZIP/CBZ archivos requieren soporte de almacenamiento directo de archivos."
      ],
      "faq": [
        {
          "question": "¿La organización reduce la calidad de imagen?",
          "answer": "ZIP /CBZ conservar formatos originales y preservar cada byte original por defecto. Elegir un formato uniforme re-encodes imágenes; los formatos de pérdida aplicables ofrecen ajustes de calidad, y los archivos pueden llegar a ser más grandes. PDF utiliza su propio proceso de embedding de imagen y no garantiza la recodificación cero para cada formato."
        },
        {
          "question": "¿Cómo se elige la primera página y nombres de archivo?",
          "answer": "La primera imagen válida en la galería se convierte en la primera página, y las exportaciones siguen el orden de la galería. ZIP /CBZ usan nombres de archivo sin igual como página- 001 por defecto, con un prefijo personalizado opcional seguro. PDF no utiliza estos ajustes de nombre de archivo."
        },
        {
          "question": "¿Cuál es la diferencia entre ZIP, CBZ y PDF?",
          "answer": "ZIP es un archivo de imagen ordenado. CBZ utiliza el mismo contenedor estándar ZIP para lectores cómicos que soportan los formatos de imagen incluidos. PDF coloca cada imagen en una página separada para la lectura directa y tiene sus propios límites de procesamiento."
        },
        {
          "question": "¿Se eliminan automáticamente imágenes cargadas o privadas?",
          "answer": "Las imágenes no se suben a Tool4Furry, y sus archivos originales permanecen inalterados. Los archivos de formato original conservan metadatos de origen. Conversión de formatos y PDF tampoco pueden garantizar la eliminación de toda la información privada, así que compruebe tanto los archivos como su contenido visible antes de compartir."
        }
      ]
    },
    "pt-BR": {
      "title": "Organizar páginas de quadrinhos para ZIP, CBZ e PDF | Tool4Furry",
      "description": "Organize páginas de quadrinhos no navegador. Reordene imagens, personalize nomes, ajuste formato e qualidade se quiser e exporte ZIP, CBZ ou PDF.",
      "h1": "Organizador de páginas de quadrinhos",
      "intro": "Organize suas páginas de quadrinhos e ilustrações e salve um arquivo compactado ou um PDF.",
      "headings": {
        "steps": "Como usar",
        "limitations": "Formatos e limitações",
        "faq": "Perguntas frequentes"
      },
      "steps": [
        "**Adicionar imagens** Escolha várias imagens ou uma pasta. Os arquivos são naturalmente classificados por nome.",
        "**Organize as páginas.** Arraste as imagens para reordená-las, confira prévias individuais ou remova a seleção. Restaurar ordem classifica novamente todos os nomes e caminhos relativos atuais.",
        "**Instalação e exportação** Selecione ZIP, CBZ ou PDF. Para ZIP/CBZ, personalize o prefixo do nome da página e mantenha os formatos originais ou converta imagens antes de fazer o download."
      ],
      "limitations": [
        "Suporta PNG, JPEG, WebP e entradas AVIF estáticas selecionadas. O ZIP/CBZ mantém bytes originais sem remover metadados de origem por padrão; as imagens são recodificadas apenas quando você escolhe um formato uniforme. A qualidade se aplica ao JPEG, WebP e AVIF. A saída AVIF requer um dispositivo e dimensões suportadas; alguns leitores CBZ não suportam WebP ou AVIF.",
        "A exportação em PDF tem processamento e limites próprios. As páginas seguem as proporções das imagens. O PDF ignora prefixos de arquivo, formato de imagem uniforme e configurações de qualidade. Alguns formatos de origem exigem conversão. A conversão de formato e o PDF não garantem a remoção de todas as informações privadas.",
        "Os seus arquivos são processados localmente no navegador atual sem carregá-los no Tool4Furry. As grandes coleções de páginas são suportadas dentro dos limites de dispositivo, navegador e modo de exportação em contagem de arquivos, tamanho, resolução e capacidade de saída. Arquivos ZIP/CBZ maiores exigem suporte direto de armazenamento de arquivos."
      ],
      "faq": [
        {
          "question": "A organização reduz a qualidade da imagem?",
          "answer": "O ZIP/CBZ mantém os formatos originais e preserva cada byte original por padrão. Escolhendo um formato uniforme recodifica imagens; os formatos de perda aplicáveis oferecem configurações de qualidade e os arquivos podem se tornar maiores. O PDF usa seu próprio processo de incorporação de imagens e não garante recodificação zero para cada formato."
        },
        {
          "question": "Como são escolhidas as primeiras páginas e os nomes dos arquivos?",
          "answer": "A primeira imagem válida da galeria torna-se a primeira página. A exportação segue a ordem das imagens. ZIP e CBZ usam nomes com zeros à esquerda por padrão, como page-001, e aceitam um prefixo personalizado seguro. Essas opções de nome não se aplicam ao PDF."
        },
        {
          "question": "Qual a diferença entre o ZIP, o CBZ e o PDF?",
          "answer": "O ZIP é um arquivo de imagens ordenado. O CBZ usa o mesmo recipiente ZIP padrão para leitores de quadrinhos que suportam os formatos de imagem incluídos. O PDF coloca cada imagem em uma página separada para leitura direta e tem seus próprios limites de processamento."
        },
        {
          "question": "As imagens são carregadas ou os dados privados são removidos automaticamente?",
          "answer": "As imagens não são carregadas no Tool4Furry, e os seus arquivos originais permanecem inalterados. Os arquivos de formato original mantêm os metadados de origem. A conversão de formato e PDF também não podem garantir a remoção de todas as informações privadas, por isso verifique os arquivos e seu conteúdo visível antes de compartilhar."
        }
      ]
    },
    "de": {
      "title": "Comicseiten sortieren und als ZIP, CBZ oder PDF speichern | Tool4Furry",
      "description": "Ordne Comicseiten lokal im Browser. Passe Seitennamen an, ändere bei Bedarf Bildformat und Qualität und exportiere ZIP, CBZ oder PDF.",
      "h1": "Comicseiten sortieren",
      "intro": "Bringe deine Comicseiten und Illustrationen in die richtige Reihenfolge und speichere sie als Bildarchiv oder PDF.",
      "headings": {
        "steps": "So funktioniert’s",
        "limitations": "Unterstützte Formate und Grenzen",
        "faq": "Häufige Fragen"
      },
      "steps": [
        "**Bilder hinzufügen** Wähle mehrere Bilder oder einen Ordner. Die Dateien werden in natürlicher Namensreihenfolge sortiert.",
        "**Seiten anordnen** Verschiebe Bilder per Ziehen, öffne einzelne Vorschauen oder entferne Seiten. „Reihenfolge zurücksetzen“ sortiert erneut nach aktuellen Dateinamen und relativen Pfaden.",
        "**Export einstellen** Wähle ZIP, CBZ oder PDF. Für ZIP und CBZ kannst du das Präfix anpassen, Originalformate behalten oder Bilder vor dem Download konvertieren."
      ],
      "limitations": [
        "Unterstützt PNG, JPEG, WebP und ausgewählte statische AVIF-Dateien. ZIP und CBZ erhalten standardmäßig Originalbytes und Metadaten. Nur ein gewähltes einheitliches Format löst eine neue Kodierung aus. JPEG, WebP und AVIF bieten Qualitätseinstellungen. AVIF hängt von Gerät und Abmessungen ab. Manche CBZ-Reader können WebP oder AVIF nicht anzeigen.",
        "PDF hat einen eigenen Export und separate Limits. Die Seitengröße folgt dem Seitenverhältnis der Bilder. Präfixe, einheitliche Bildformate und Qualitätseinstellungen für Archive gelten hier nicht. Manche Eingaben werden konvertiert. Formatkonvertierung und PDF garantieren keine vollständige Entfernung privater Informationen.",
        "Die Dateien werden lokal im Browser verarbeitet und nicht an Tool4Furry übertragen. Große Sammlungen unterliegen den Datei-, Größen-, Auflösungs- und Ausgabelimits des Geräts, Browsers und Exportmodus. Größere ZIP- oder CBZ-Archive erfordern direktes Speichern."
      ],
      "faq": [
        {
          "question": "Sinkt beim Sortieren die Bildqualität?",
          "answer": "ZIP und CBZ erhalten im Originalformat jedes Byte. Ein einheitliches Format kodiert Bilder erneut. Geeignete verlustbehaftete Formate bieten Qualitätseinstellungen, und Dateien können größer werden. PDF verwendet einen eigenen Bildimport und kann manche Formate neu kodieren."
        },
        {
          "question": "Wie werden die erste Seite und die Dateinamen bestimmt?",
          "answer": "Das erste gültige Bild in der Galerie wird zur ersten Seite. Der Export folgt der Galeriereihenfolge. ZIP und CBZ verwenden Dateinamen mit führenden Nullen, etwa page-001. Du kannst ein sicheres Präfix festlegen. Für PDF gelten diese Namen nicht."
        },
        {
          "question": "Worin unterscheiden sich ZIP, CBZ und PDF?",
          "answer": "ZIP ist ein sortiertes Bildarchiv. CBZ verwendet denselben ZIP-Container für Comic-Reader, die die enthaltenen Bildformate unterstützen. PDF zeigt jedes Bild auf einer eigenen Seite und hat eigene Verarbeitungslimits."
        },
        {
          "question": "Werden Bilder hochgeladen oder private Angaben automatisch entfernt?",
          "answer": "Tool4Furry erhält deine Bilder nicht. Die Originaldateien bleiben unverändert. Archive im Originalformat behalten die Quellmetadaten. Auch Formatkonvertierung und PDF können private Daten nicht garantiert vollständig entfernen. Prüfe vor dem Teilen die Dateien und ihren sichtbaren Inhalt."
        }
      ]
    },
    "fr": {
      "title": "Organiser des planches de BD et les exporter en ZIP, CBZ ou PDF | Tool4Furry",
      "description": "Importez des planches de bande dessinée, prévisualisez et réorganisez les pages, puis exportez-les en ZIP, CBZ ou PDF.",
      "h1": "Organisation de planches de BD",
      "intro": "Organisez vos planches de bande dessinée et vos illustrations, puis enregistrez une archive d’images ou un PDF.",
      "headings": {
        "steps": "Mode d’emploi",
        "limitations": "Formats pris en charge et limites",
        "faq": "Questions fréquentes"
      },
      "steps": [
        "**Ajouter des images** Choisissez plusieurs images ou un dossier. Les fichiers sont naturellement classés par nom.",
        "**Arrangez les pages** Faites glisser les images pour les réorganiser, prévisualiser chaque page ou supprimer une sélection. L’ordre de réinitialisation classe à nouveau tous les noms de fichiers actuels et les chemins relatifs.",
        "**Installation et exportation** Choisissez ZIP, CBZ ou PDF. Pour ZIP/CBZ, personnalisez le préfixe du nom de page et conservez les formats originaux ou convertissez les images avant de les télécharger."
      ],
      "limitations": [
        "Prend en charge les entrées PNG, JPEG, WebP et AVIF statiques sélectionnées. ZIP/CBZ conserve les octets originaux sans supprimer les métadonnées de source par défaut ; les images ne sont recodées que lorsque vous choisissez un format uniforme. La qualité s’applique à JPEG, WebP et AVIF. La sortie AVIF nécessite un dispositif et des dimensions pris en charge ; certains lecteurs CBZ ne prennent pas en charge WebP ou AVIF.",
        "PDF utilise un pipeline d’exportation et un budget de ressources séparés, avec des pages dimensionnées en fonction du ratio d’aspect de l’image. Les préfixes d’archives, les formats d’images uniformes et les paramètres de qualité ne s’appliquent pas. Certains formats de source nécessitent une conversion. Ni la conversion en format ni le PDF ne peuvent garantir la suppression de toutes les informations privées.",
        "Vos fichiers sont traités localement dans le navigateur actuel sans les envoyer à un serveur Tool4Furry. Les collections de grandes pages sont prises en charge dans les limites de l’appareil, du navigateur et du mode d’exportation en ce qui concerne le nombre de fichiers, la taille, la résolution et la capacité de sortie. Les archives ZIP/CBZ plus grandes nécessitent un support direct de sauvegarde de fichiers."
      ],
      "faq": [
        {
          "question": "L’organisation réduit- elle la qualité de l’image ?",
          "answer": "ZIP/CBZ conserve les formats originaux et conserve chaque octet d’origine par défaut. Le choix d’un format uniforme recode les images ; les formats perdus applicables offrent des paramètres de qualité et les fichiers peuvent devenir plus grands. PDF utilise son propre processus d’intégration d’images et ne garantit pas de recodage zéro pour chaque format."
        },
        {
          "question": "Comment choisir la première page et les noms de fichiers ?",
          "answer": "La première image valide dans la galerie devient la première page, et les exportations suivent l’ordre de la galerie. ZIP/CBZ utilise par défaut des noms de fichiers nuls comme page-001 avec un préfixe personnalisé sécurisé optionnel. PDF n’utilise pas ces paramètres de nom de fichier."
        },
        {
          "question": "Quelle est la différence entre ZIP, CBZ et PDF ?",
          "answer": "ZIP est une archive d’images ordonnée. CBZ utilise le même conteneur ZIP standard pour les lecteurs de bande dessinée qui prennent en charge les formats d’image inclus. Le PDF place chaque image sur une page séparée pour la lecture directe et a ses propres limites de traitement."
        },
        {
          "question": "Les images sont-elles envoyées à un serveur et les données privées supprimées automatiquement ?",
          "answer": "Les images ne sont pas envoyées à un serveur Tool4Furry, et vos fichiers originaux restent inchangés. Les archives au format original conservent les métadonnées de source. La conversion en format et le PDF ne peuvent pas non plus garantir la suppression de toutes les informations privées, alors vérifiez les fichiers et leur contenu visible avant de partager."
        }
      ]
    }
  },
  "csv-json-converter": {
    "zh-Hant": {
      "title": "線上 CSV 與 JSON 轉換工具 - 雙向轉換與表格預覽 | Tool4Furry",
      "description": "線上將 CSV 轉換為 JSON，或將 JSON 轉換為 CSV、TSV。支援分隔符檢測、類型推斷、巢狀物件展開、數字精度保真及表格預覽，全部在瀏覽器本機處理。",
      "h1": "CSV／JSON 轉換",
      "intro": "在 CSV 與 JSON 之間快速轉換資料，靈活設定表頭、分隔符及資料類型，透過原始碼和表格預覽檢查結果，並儲存完整轉換檔案。",
      "steps": [
        "**選擇轉換方向：** 在 CSV → JSON 和 JSON → CSV 之間切換，輸入、貼上或匯入本機資料檔案。",
        "**設定轉換規則：** 根據需要調整分隔符、表頭、資料類型、JSON 結構及其他輸出選項。",
        "**檢查轉換結果：** 工具自動轉換資料，可切換原始碼或表格檢視，分頁檢視記錄及完整單元格。",
        "**儲存結果：** 複製完整轉換內容，或下載 CSV、TSV、JSON 檔案。也可以複製結果，切換方向後貼上到輸入欄進行反向轉換。"
      ],
      "limitations": [
        "支援 UTF-8 編碼的 CSV、TSV 和 JSON 檔案。CSV 支援逗號、分號、Tab 和直線分隔符，以及引號轉義和多行欄位。",
        "CSV 可轉換為 JSON 物件陣列或二維陣列，預設保留欄位字串。可選類型推斷可能改變欄位的類型及數值表示。",
        "JSON 支援單個物件、物件陣列及規則二維陣列。巢狀物件可保留為 JSON 字串或展開為列，巢狀陣列不會自動展開為多行。",
        "JSON 數字字面量在 CSV 輸出中保留原始表示。CSV 不具備完整的 JSON 類型系統，雙向轉換不保證恢復全部原始結構、類型及空值語義。",
        "CSV 輸入上限為 64 MiB，JSON 輸入上限為 16 Mi UTF-16 程式碼單元及 500,000 個解析節點，轉換輸出上限為 64 MiB。大型資料可能僅顯示區域性原始碼預覽，但成功轉換後仍可下載完整結果。",
        "資料轉換在瀏覽器本機完成，不上傳或持久儲存資料。可選 Excel 公式注入防護會修改具有公式風險的欄位內容；工具不支援 XLSX 檔案轉換。"
      ],
      "faq": [
        {
          "question": "CSV 轉換為 JSON 時會丟失前導零嗎？",
          "answer": "預設不會。工具預設將 CSV 欄位保留為字串，例如 001 仍然是字串 \"001\"。智慧類型推斷是可選功能，並保留帶前導零及存在數值精度風險的欄位。"
        },
        {
          "question": "支援包含巢狀物件的 JSON 嗎？",
          "answer": "支援。巢狀物件預設作為 JSON 字串寫入 CSV，也可以選擇展開為獨立列。巢狀陣列保留為 JSON 字串，不自動產生額外記錄。"
        },
        {
          "question": "可以轉換大檔案嗎？",
          "answer": "可以。工具使用 Worker 進行本機轉換，支援最大 64 MiB 的 CSV 輸入。JSON 輸入及轉換輸出具有獨立的資源預算。大型結果可透過分頁表格檢視，並下載完整檔案。"
        },
        {
          "question": "為什麼 CSV 轉回 JSON 後與原始 JSON 不完全一樣？",
          "answer": "CSV 沒有統一的資料類型和巢狀結構定義。數字、布林值、空值和巢狀物件轉換為 CSV 後，可能無法自動恢復其原始 JSON 語義。"
        }
      ]
    },
    "ja": {
      "title": "オンライン CSV・JSON 変換 - 相互変換と表のプレビュー | Tool4Furry",
      "description": "CSV から JSON、または JSON から CSV や TSV に変換します。区切り文字の検出、型の推定、入れ子のオブジェクト、数値の精度、表のプレビューに対応します。",
      "h1": "CSV・JSON 変換",
      "intro": "CSV と JSON を相互変換します。区切り文字、ヘッダー、データ型を調整し、ソースや表で結果を見てから、変換したファイル全体を保存できます。",
      "steps": [
        "**方向を選ぶ** CSV から JSON または JSON から CSV を選択し、ローカルデータファイルを入力、貼り付け、またはインポートします。",
        "**変換の設定** 区切り文字、ヘッダ、データ型JSON構造および他の出力オプションを調整します。",
        "**結果を確認する** 変換は自動的に実行されます。 ソースとテーブルのビュー間の切り替えで、レコードと完全なセル値を確認します。",
        "**出力を保存** 完全な結果をコピーするか、CSV、TSVまたはJSONファイルをダウンロードします。 結果を取り戻すには、指示を切り替えて、入力ペインに貼り付けます。"
      ],
      "limitations": [
        "サポートUTF-8CSV、TSVおよびJSONファイル。 CSVは、コンマ、セミコロン、タブ、パイプ区切り、エスケープされた引用符、マルチラインフィールドをサポートしています。",
        "CSV は JSON オブジェクト配列または2次元配列に変換できます。フィールドはデフォルトで文字列のままです。オプション型の推論は、フィールドタイプと数値表現を変更することがあります。",
        "JSON 入力は、オブジェクト、オブジェクトの配列、長方形の配列をサポートしています。 ネストされたオブジェクトは、JSON 文字列としてシリアライズするか、列に平らにすることができます。 ネストされた配列は、複数の行に展開されません。",
        "JSON 数値リテラルはCSV 出力で元の表現を保持します。 CSV 完全なJSON タイプシステムが欠けているので、往復変換は、すべての元の構造、タイプまたはnull値の保存を保証することができません。",
        "CSV 入力は、64 MiB に制限されます。 JSON 入力は、16 Mi UTF-16 コードユニットと500,000 パースされたノードに限られます。 変換された出力は、64 MiB に限定されています。 完全なダウンロードが成功した変換後に利用できたまま、大きな結果は部分的なソースプレビューを持っているかもしれません。",
        "データはアップロードや持続的なストレージなしでローカルで処理されます。 オプションのスプレッドシート式噴射保護は、潜在的に危険なフィールド値を変更します。 XLSX 変換はサポートされていません。"
      ],
      "faq": [
        {
          "question": "変換 CSV に JSON リードゼロを削除しますか?",
          "answer": "デフォルトでは無い。CSV フィールドは文字列のままで、001 といった値が \"001\" として保存される。オプション型推論は、先頭のゼロや特定された数値精度リスクで値を保持する。"
        },
        {
          "question": "ネストされたJSONオブジェクトをCSVに変換できますか?",
          "answer": "はい。 ネストされたオブジェクトは、デフォルトでJSON文字列としてシリアライズされているか、別の列に平らにすることができます。 ネストされた配列は、追加の行を作成するのではなくJSON文字列のままです。"
        },
        {
          "question": "大きいファイルを変換できますか?",
          "answer": "はい。コンバージョンは、ワーカーにローカルで実行され、CSV までのファイル 64 MiB. JSON 入力と変換された出力は、別々のリソース予算を持っています。 大規模な結果は、ペジネーションテーブルを使用して検査し、フルにダウンロードすることができます。"
        },
        {
          "question": "なぜ変換 CSV 戻る JSON 異なるデータを生成しますか?",
          "answer": "CSV は、ユニバーサルタイプシステムまたはネストされたデータ構造を定義しません。 数値、ブールアンス、ヌル値、ネストされたオブジェクトは、元のJSONのセマティクスを自動的に回復することはできません。"
        }
      ]
    },
    "ko": {
      "title": "온라인 CSV·JSON 변환기 · TSV 지원 | Tool4Furry",
      "description": "CSV를 JSON으로, JSON을 CSV나 TSV로 변환하세요. 구분자 감지, 유형 추론, 중첩 객체, 숫자 정밀도 유지와 표 미리보기를 브라우저에서 지원합니다.",
      "h1": "CSV / JSON 변환기",
      "intro": "구분자, 헤더, 데이터 유형을 설정해 CSV와 JSON을 변환하세요. 결과를 원본 텍스트 또는 표로 확인하고 파일 전체를 다운로드할 수 있습니다.",
      "steps": [
        "**방향 선택:** CSV에서 JSON 또는 JSON에서 CSV를 선택하고 데이터를 입력, 붙여 넣거나 파일에서 가져오세요.",
        "**변환 설정:** 구분자, 헤더, 데이터 유형, JSON 구조와 기타 출력 옵션을 조정하세요.",
        "**결과 확인:** 변환은 자동으로 진행됩니다. 소스와 표 보기를 오가며 레코드와 셀 전체 값을 살펴보세요.",
        "**결과 저장:** 전체 결과를 복사하거나 CSV, TSV, JSON 파일로 저장하세요. 역변환하려면 방향을 바꾸고 입력 영역에 결과를 붙여 넣으세요."
      ],
      "limitations": [
        "지원 UTF-8 CSV, TSV 및 JSON 파일. CSV는 comma, semicolon, 탭 및 관 delimiters, 피난된 따옴표 및 다선 분야를 지원합니다.",
        "CSV는 JSON 목표 배열 또는 2차원 배열로 개조될 수 있습니다. 분야는 과태에 의해 끈을 남아 있습니다. 선택적인 유형 inference는 분야 유형과 숫자 표현을 바꾸지도 모릅니다.",
        "JSON 입력에는 단일 객체, 객체 배열, 행마다 열 수가 같은 배열을 사용할 수 있습니다. 중첩 객체는 JSON 문자열로 직렬화하거나 여러 열로 펼칠 수 있습니다. 중첩 배열을 여러 행으로 펼치지는 않습니다.",
        "CSV 출력에서 JSON 숫자 리터럴의 원래 표기를 유지합니다. CSV에 JSON과 같은 완전한 타입 체계가 없으므로 왕복 변환 시 모든 구조, 타입 또는 null 값이 보존되지는 않습니다.",
        "CSV 입력은 64 MiB로 제한됩니다. JSON 입력은 16 Mi UTF-16 코드 단위 및 500,000 파드 노드에 제한됩니다. 변환 된 출력은 64 MiB로 제한됩니다. 큰 결과는 성공적인 변환 후 완전한 다운로드가 유효하다 동안 부분 소스 미리보기가있을 수 있습니다.",
        "데이터는 업로드 또는 영구 저장없이 로컬로 처리됩니다. 선택적인 스프레드 시트 공식 주입 보호는 잠재적으로 위험한 필드 값을 조절합니다. XLSX 변환은 지원되지 않습니다."
      ],
      "faq": [
        {
          "question": "CSV를 JSON으로 바꾸면 값 앞의 0이 사라지나요?",
          "answer": "기본 설정에서는 CSV 필드를 문자열로 유지하므로 001은 “001”로 보존합니다. 타입 추론을 켜도 앞에 0이 붙거나 숫자 정밀도를 잃을 가능성이 있는 값은 그대로 둡니다."
        },
        {
          "question": "중첩된 JSON 객체를 CSV로 변환할 수 있나요?",
          "answer": "예. 배열된 객체는 기본적으로 JSON 문자열로 직렬화되거나 별도의 열으로 평평하게 될 수 있습니다. 배열은 추가 행을 만들기 보다는 오히려 JSON 문자열 남아 있습니다."
        },
        {
          "question": "큰 파일도 변환할 수 있나요?",
          "answer": "예. 변환은 브라우저의 Worker에서 실행되며 CSV 파일은 최대 64 MiB까지 지원합니다. JSON 입력과 변환 결과에는 각각 별도의 리소스 한도가 적용됩니다. 결과가 많으면 페이지를 나눠 표로 확인할 수 있고 전체 결과를 내려받을 수 있습니다."
        },
        {
          "question": "CSV를 다시 JSON으로 바꾸면 값이 달라지는 이유는 무엇인가요?",
          "answer": "CSV 표준에는 공통 타입 체계나 중첩 데이터 구조가 없습니다. 숫자, 불리언, null, 중첩 객체를 다시 JSON으로 변환할 때 원래 의미가 자동으로 복원되지 않을 수 있습니다."
        }
      ]
    },
    "es": {
      "title": "Conversor CSV y JSON en línea – Convertir CSV, TSV y JSON en el navegador | Tool4Furry",
      "description": "Convierte, inspecciona y exporta datos CSV, TSV y JSON.",
      "h1": "Conversor CSV y JSON",
      "intro": "Convertir datos entre CSV y JSON con configuración flexible de delimitador, encabezado y tipo de datos. Inspeccione sus resultados en vista de fuente o tabla y descargue el archivo convertido completo.",
      "steps": [
        "**Elija una dirección** Seleccione CSV a JSON o JSON a CSV, a continuación, introduzca, pegar o importar un archivo de datos local.",
        "**Configurar conversión** Ajuste de delimitadores, encabezados, tipos de datos, JSON estructura y otras opciones de salida.",
        "**Revisa tus resultados** Conversión se ejecuta automáticamente. Interruptor entre las vistas de fuentes y tablas para inspeccionar los registros y los valores celulares completos.",
        "**Guardar la salida** Copie el resultado completo o descargue un archivo CSV, TSV o JSON. Para convertir el resultado de vuelta, cambie las direcciones y pegarlo en el panel de entrada."
      ],
      "limitations": [
        "Soportes UTF-8 CSV, TSV y JSON archivos. CSV soporta coma, semicollón, delimitadores de pestañas y tuberías, citas escapadas y campos multilíneas.",
        "CSV se puede convertir en JSON arrays de objetos o arrays bidimensionales. Los campos siguen siendo cadenas por defecto. Tipo inferencia opcional puede cambiar tipos de campo y representaciones numéricas.",
        "JSON entrada soporta un solo objeto, arrays de objetos y arrays rectangulares. Los objetos anidados pueden ser serializados como cadenas JSON o aplanados en columnas. Los arrays anidados no se expanden en múltiples filas.",
        "JSON literales numéricos conservan sus representaciones originales en CSV salida. CSV carece de un sistema completo JSON tipo, por lo que la conversión de ida y vuelta no puede garantizar la preservación de cada estructura original, tipo o valor nulo.",
        "CSV entrada se limita a 64 MiB. JSON entrada se limita a 16 unidades de código Mi UTF-16 y 500,000 nodos pares. La salida convertida se limita a 64 MiB. Grandes resultados pueden tener previsiones de fuente parcial mientras que las descargas completas permanecen disponibles después de la conversión exitosa.",
        "Los datos se procesan localmente sin cargas ni almacenamiento persistente. La protección de la inyección de la hoja de cálculo opcional modifica valores de campo potencialmente peligrosos. XLSX La conversión no es compatible."
      ],
      "faq": [
        {
          "question": "¿La conversión CSV a JSON elimina los ceros principales?",
          "answer": "No por defecto. CSV campos siguen siendo cadenas, por lo que un valor como 001 se conserva como \" 001 \". La inferencia de tipo opcional también preserva valores con ceros líderes o riesgos de precisión numérica identificados."
        },
        {
          "question": "¿Puedo convertir objetos anidados JSON a CSV?",
          "answer": "Sí. Los objetos anidados se serializan como JSON cadenas por defecto o se pueden aplanar en columnas separadas. Los arrays anidados permanecen JSON cadenas en lugar de crear filas adicionales."
        },
        {
          "question": "¿Puedo convertir archivos grandes?",
          "answer": "Sí. La conversión se ejecuta localmente en un Worker y soporta CSV archivos hasta 64 MiB. JSON entrada y salida convertida tienen presupuestos de recursos separados. Grandes resultados se pueden inspeccionar utilizando tablas paginadas y descargar en su totalidad."
        },
        {
          "question": "¿Por qué la conversión CSV de nuevo a JSON produce diferentes datos?",
          "answer": "CSV no define un sistema de tipo universal o estructura de datos anidados. Los números, booleanos, valores nulos y objetos anidados pueden no recuperar su semántica original JSON automáticamente."
        }
      ]
    },
    "pt-BR": {
      "title": "Converter CSV para JSON e JSON para CSV online | Tool4Furry",
      "description": "Converta CSV para JSON ou JSON para CSV e TSV. Detecte delimitadores, infira tipos e mantenha precisão numérica, com prévia em tabela no navegador.",
      "h1": "Conversor CSV e JSON",
      "intro": "Converta dados entre CSV e JSON com opções de delimitador, cabeçalho e tipo. Inspecione a saída como texto ou tabela e baixe o resultado completo.",
      "steps": [
        "**Escolha uma direcção** Selecione CSV para JSON ou JSON para CSV, em seguida, introduzir, colar ou importar um arquivo de dados local.",
        "**Configuração de conversão** Ajustar delimitadores, cabeçalhos, tipos de dados, estrutura JSON e outras opções de saída.",
        "**Revisem os seus resultados** A conversão é executada automaticamente. Passe entre as visualizações da fonte e da tabela para inspecionar os registos e completar os valores da célula.",
        "**Salvar a saída** Copiar o resultado completo ou baixar um arquivo CSV, TSV ou JSON. Para converter o resultado de volta, alterar as direções e colar no painel de entrada."
      ],
      "limitations": [
        "Suporta arquivos UTF-8 CSV, TSV e JSON. CSV suporta vírgula, semicolon, fichas e delimitadores de tubo, citações escapadas e campos multilínea.",
        "O CSV pode ser convertido em arranjos de objetos JSON ou arranjos bidimensionais. Por padrão, os campos continuam como strings. A inferência opcional pode alterar os tipos dos campos e as representações numéricas.",
        "A entrada JSON aceita um objeto, uma lista de objetos ou um array retangular. Objetos aninhados podem ser serializados como texto JSON ou distribuídos em colunas. Arrays aninhados não são distribuídos em várias linhas.",
        "Os literais numéricos JSON mantêm suas representações originais na saída do CSV. O CSV não possui um sistema completo de tipo JSON, por isso a conversão de ida e volta não pode garantir a preservação de cada estrutura, tipo ou valor nulo original.",
        "A entrada CSV tem limite de 64 MiB. Para JSON, o limite é de 16 Mi de unidades de código UTF-16 e 500.000 nós analisados. A saída da conversão tem limite de 64 MiB. Resultados grandes podem ter prévias parciais, mas o download completo fica disponível após a conversão.",
        "Os dados são processados localmente sem uploads ou armazenamento persistente. A proteção opcional de injeção de fórmulas de planilha modifica os valores de campo potencialmente perigosos. A conversão XLSX não é suportada."
      ],
      "faq": [
        {
          "question": "A conversão de CSV para JSON remove os zeros principais?",
          "answer": "Por padrão, não. Os campos CSV permanecem como strings, então 001 é preservado como \"001\". A inferência opcional também preserva campos com zeros à esquerda ou que possam perder precisão numérica."
        },
        {
          "question": "Posso converter objetos JSON aninhados em CSV?",
          "answer": "Sim. Os objetos aninhados são serializados como cadeias JSON por padrão ou podem ser achatados em colunas separadas. As matrizes aninhadas permanecem como cadeias JSON em vez de criar linhas adicionais."
        },
        {
          "question": "Posso converter arquivos grandes?",
          "answer": "Sim. A conversão roda em um Worker no navegador e aceita arquivos CSV de até 64 MiB. A entrada JSON e o resultado convertido têm limites próprios. Você pode examinar resultados grandes em tabelas paginadas e baixá-los na íntegra."
        },
        {
          "question": "Por que a conversão de CSV de volta para JSON produz dados diferentes?",
          "answer": "CSV não define um sistema de tipo universal ou estrutura de dados aninhados. Números, booleanos, valores nulos e objetos aninhados podem não recuperar sua semântica JSON original automaticamente."
        }
      ]
    },
    "de": {
      "title": "CSV in JSON und JSON in CSV oder TSV umwandeln | Tool4Furry",
      "description": "Konvertiere CSV und JSON lokal im Browser. Mit Trennzeichenerkennung, Typableitung, verschachtelten Objekten, präzisen Zahlen und Tabellenvorschau.",
      "h1": "CSV- und JSON-Konverter",
      "intro": "Wandle CSV und JSON ineinander um. Stimme Trennzeichen, Kopfzeilen und Datentypen ab, prüfe das Ergebnis in der Quell- oder Tabellenansicht und speichere die vollständige Datei.",
      "steps": [
        "**Richtung auswählen** Wähle CSV nach JSON oder JSON nach CSV. Gib Daten ein, füge sie ein oder importiere eine lokale Datei.",
        "**Konvertierung einstellen** Passe Trennzeichen, Kopfzeilen, Datentypen, JSON-Struktur und weitere Ausgabeeinstellungen an.",
        "**Ergebnis prüfen** Die Konvertierung läuft automatisch. Prüfe vollständige Zellwerte und Datensätze in der Quell- und Tabellenansicht.",
        "**Ausgabe speichern** Kopiere das vollständige Ergebnis oder lade CSV, TSV oder JSON herunter. Für die Rückkonvertierung wechsle die Richtung und füge das Ergebnis ein."
      ],
      "limitations": [
        "Unterstützt UTF-8-Dateien in CSV, TSV und JSON. CSV bietet Komma, Semikolon, Tabulator und senkrechten Strich sowie maskierte Anführungszeichen und mehrzeilige Felder.",
        "CSV kann zu JSON-Objekt-Arrays oder zweidimensionalen Arrays werden. Standardmäßig bleiben Felder Zeichenfolgen. Die optionale Typerkennung kann Datentypen und Zahlendarstellung verändern.",
        "JSON akzeptiert ein Objekt, ein Array aus Objekten oder ein rechteckiges Array. Verschachtelte Objekte lassen sich als JSON-Zeichenfolgen serialisieren oder auf Spalten verteilen. Verschachtelte Arrays erzeugen keine weiteren Zeilen.",
        "JSON-Zahlenliterale behalten ihre Schreibweise in der CSV-Ausgabe. CSV hat kein vollständiges JSON-Typsystem. Die Rückkonvertierung kann ursprüngliche Struktur, Typen und null-Werte nicht vollständig garantieren.",
        "CSV-Eingabe bis 64 MiB, JSON-Eingabe bis 16 Mi UTF-16-Codeeinheiten und 500.000 gelesene Knoten. Die Ausgabe ist auf 64 MiB begrenzt. Bei großen Ergebnissen kann die Quellvorschau gekürzt sein. Der Download bleibt nach erfolgreicher Konvertierung vollständig.",
        "Die Verarbeitung läuft lokal ohne Upload oder dauerhafte Speicherung. Der optionale Schutz vor Tabellenformeln verändert potenziell gefährliche Feldwerte. XLSX wird nicht konvertiert."
      ],
      "faq": [
        {
          "question": "Entfernt die Umwandlung von CSV zu JSON führende Nullen?",
          "answer": "Standardmäßig bleiben CSV-Felder Zeichenfolgen. Aus 001 wird \"001\". Die optionale Typerkennung erhält auch Werte mit führenden Nullen oder erkannter Gefahr eines Präzisionsverlusts."
        },
        {
          "question": "Kann ich verschachtelte JSON-Objekte in CSV umwandeln?",
          "answer": "Ja. Verschachtelte Objekte werden standardmäßig zu JSON-Zeichenfolgen oder lassen sich auf einzelne Spalten verteilen. Verschachtelte Arrays bleiben JSON-Zeichenfolgen und erzeugen keine zusätzlichen Zeilen."
        },
        {
          "question": "Kann ich große Dateien konvertieren?",
          "answer": "Ja. Ein lokaler Worker verarbeitet CSV-Dateien bis 64 MiB. Für JSON-Eingabe und konvertierte Ausgabe gelten eigene Limits. Große Ergebnisse werden seitenweise angezeigt und lassen sich vollständig herunterladen."
        },
        {
          "question": "Warum liefert die Rückkonvertierung nach JSON andere Daten?",
          "answer": "CSV definiert kein allgemeines Typsystem und keine verschachtelte Struktur. Zahlen, boolesche Werte, null-Werte und verschachtelte Objekte erhalten ihre ursprüngliche JSON-Bedeutung nicht zwangsläufig zurück."
        }
      ]
    },
    "fr": {
      "title": "Convertir du CSV en JSON et du JSON en CSV en ligne | Tool4Furry",
      "description": "Transformez des tableaux CSV et des données JSON compatibles. Ajustez les paramètres de lecture et vérifiez le résultat avant de l’enregistrer.",
      "h1": "Convertisseur CSV et JSON",
      "intro": "Convertissez des données entre CSV et JSON avec des paramètres de séparateur, d’en-tête et de types. Examinez les résultats en mode source ou tableau, puis téléchargez le fichier complet.",
      "steps": [
        "**Choisissez une direction** Sélectionnez CSV à JSON ou JSON à CSV, puis entrez, collez ou importez un fichier de données local.",
        "**Configurer la conversion** Ajustez les délimiteurs, les en-têtes, les types de données, la structure JSON et autres options de sortie.",
        "**Examinez vos résultats** La conversion fonctionne automatiquement. Passez entre les vues source et table pour inspecter les enregistrements et compléter les valeurs de cellules.",
        "**Enregistrer la sortie** Copiez le résultat complet ou téléchargez un fichier CSV, TSV ou JSON. Pour convertir le résultat à nouveau, changez d’orientation et collez-le dans le panneau d’entrée."
      ],
      "limitations": [
        "Prend en charge les fichiers CSV, TSV et JSON UTF-8. CSV prend en charge les délimiteurs de virgule, de demi-colonne, d’onglets et de tuyaux, des citations échappées et des champs multilines.",
        "Le CSV peut être converti en tableaux d’objets JSON ou en tableaux bidimensionnels. Les champs restent des chaînes par défaut. L’inférence optionnelle de type peut modifier les types de champs et les représentations numériques.",
        "L’entrée JSON prend en charge un seul objet, des matrices d’objets et des matrices rectangulaires. Les objets nichés peuvent être sérialisés sous forme de chaînes JSON ou aplatisés en colonnes. Les matrices nichées ne sont pas élargies en plusieurs rangées.",
        "Les littéraux numériques JSON conservent leurs représentations originales dans la sortie CSV. CSV ne dispose pas d’un système complet de type JSON, de sorte que la conversion aller-retour ne peut garantir la préservation de chaque structure, type ou valeur nulle d’origine.",
        "L’entrée CSV est limitée à 64 MiB. L’entrée JSON est limitée à 16 unités de code UTF-16 Mi et à 500 000 nœuds analysés. La sortie convertie est limitée à 64 MiB. Les grands résultats peuvent avoir des prévisualisations partielles de la source tandis que les téléchargements complets restent disponibles après une conversion réussie.",
        "Les données sont traitées localement sans envoi à un serveur ni stockage permanent. La protection par injection de formule de feuille de calcul optionnelle modifie les valeurs de champ potentiellement dangereuses. La conversion XLSX est non prise en charge."
      ],
      "faq": [
        {
          "question": "La conversion de CSV en JSON supprime-t-elle les zéros principaux ?",
          "answer": "Pas par défaut. Les champs CSV restent des chaînes, de sorte qu’une valeur telle que 001 est conservée comme \"001\". L’inférence de type facultative préserve également des valeurs avec des zéros principaux ou des risques de précision numérique identifiés."
        },
        {
          "question": "Puis-je convertir des objets JSON en CSV ?",
          "answer": "- Oui, c’est vrai. Les objets nichés sont sérialisés sous forme de chaînes JSON par défaut ou peuvent être aplatis dans des colonnes séparées. Les matrices nichées restent des chaînes JSON plutôt que de créer des lignes supplémentaires."
        },
        {
          "question": "Je peux convertir de grands fichiers ?",
          "answer": "- Oui, c’est vrai. La conversion se déroule localement dans un Worker et prend en charge des fichiers CSV jusqu’à 64 MiB. L’entrée JSON et la sortie convertie ont des budgets de ressources distincts. Les grands résultats peuvent être inspectés à l’aide de tableaux paginés et téléchargés dans leur intégralité."
        },
        {
          "question": "Pourquoi la conversion de CSV en JSON produit-elle des données différentes ?",
          "answer": "Le CSV ne définit pas un système de type universel ou une structure de données nichée. Les nombres, les booleans, les valeurs nulles et les objets nichés peuvent ne pas récupérer leur sémantique JSON d’origine automatiquement."
        }
      ]
    }
  },
  "exif-metadata": {
    "zh-Hant": {
      "title": "線上 EXIF 檢視與批次清除工具 - 圖片中繼資料 | Tool4Furry",
      "description": "線上檢視 JPEG、PNG、WebP 圖片的 EXIF、拍攝時間、裝置和 GPS 等資訊。支援瀏覽器本機批次無損清理、清理前後欄位對照、逐張下載與 ZIP 打包，無需上傳圖片。",
      "h1": "圖片中繼資料",
      "intro": "檢視圖片攜帶的拍攝資訊，清理不需要的中繼資料，安心分享作品。",
      "steps": [
        "**新增圖片：** 選擇圖片或資料夾，可以一次匯入多張 JPEG、PNG、WebP 圖片。",
        "**檢視中繼資料：** 按一下檔案，在右側檢視可識別的拍攝時間、裝置、GPS 等資訊，以及需要注意的隱私欄位。",
        "**清理與下載：** 單獨清理或批次清理中繼資料，檢視清理前後的欄位變化，逐張下載或打包為 ZIP。"
      ],
      "limitations": [
        "支援靜態 JPEG、PNG、WebP 圖片。暫不支援 AVIF 無損清理、動畫圖片及部分特殊格式。",
        "清理僅針對能夠安全識別和處理的來源中繼資料，必要的圖片方向和色彩資訊可能保留。不保證刪除所有隱藏資訊。",
        "清理過程不重新編碼圖片像素，原始檔案不會被修改。所有處理均在瀏覽器本機完成，檔案數量、大小及解析度受裝置限制。"
      ],
      "faq": [
        {
          "question": "圖片會上傳到伺服器嗎？",
          "answer": "不會。圖片讀取、中繼資料檢視、清理和下載都在目前瀏覽器中完成，無需上傳。處理結果不會被持久儲存。"
        },
        {
          "question": "清理 EXIF 會降低圖片畫質嗎？",
          "answer": "不會。受支援的中繼資料清理不重新編碼圖片像素，因此不會引入有失真壓縮。清理後的檔案大小可能變化，必要的方向資訊也可能保留。"
        },
        {
          "question": "為什麼沒有顯示 GPS 或拍攝時間？",
          "answer": "有些圖片本身不包含這些資訊，也可能使用了目前工具無法可靠解析的中繼資料結構。工具只展示實際識別到的欄位，不會推測缺失的資訊。"
        },
        {
          "question": "能保證徹底刪除所有隱私資訊嗎？",
          "answer": "不能。工具會清理受支援的常見 EXIF、GPS 等來源中繼資料，但無法保證清除所有未知私有欄位、隱藏資訊或直接存在於圖片畫面中的內容。無法安全清理的圖片會明確提示失敗。"
        }
      ],
      "headings": {
        "steps": "使用步驟",
        "limitations": "支援格式與限制",
        "faq": "常見問題"
      }
    },
    "ja": {
      "title": "画像の EXIF を確認・削除 - 写真のメタデータを一括処理 | Tool4Furry",
      "description": "JPEG、PNG、WebP の EXIF や、機種、撮影日時、GPS などのメタデータを確認します。対応する個人情報を画像の再エンコードなしで一括削除し、結果を画像や ZIP で保存できます。",
      "h1": "画像の EXIF・メタデータ",
      "intro": "画像にどのような情報が含まれているか調べ、共有する前に不要なメタデータを取り除けます。",
      "headings": {
        "steps": "使い方",
        "limitations": "対応形式と制限",
        "faq": "よくある質問"
      },
      "steps": [
        "**画像の追加** 複数のJPEG、PNGまたはWebPファイルをインポートするための画像またはフォルダを選択します。",
        "**メタデータを調べる** 認識可能なカメラ、日付、GPS、その他のメタデータフィールドを表示するためのファイルを選択します。",
        "**クリーンでダウンロード** 個々のファイルやバッチ全体からメタデータを削除し、変更を確認し、クリーンな画像を別々にまたはZIPとしてダウンロードします。"
      ],
      "limitations": [
        "静的JPEG、PNGおよびWebP画像をサポートしています。 無損失AVIFメタデータのクリーニング、アニメーション画像、およびいくつかの特殊なフォーマットはサポートされていません。",
        "安全に認識・加工できるソースメタデータのみが削除されます。必要なオリエンテーションとサポートされたカラー情報は残っています。すべての隠れた情報の完全な除去は保証できません。",
        "クリーンアップは、イメージピクセルを再エンコードしたり、元のファイルを変更したりしません。 処理は、デバイスファイルカウント、サイズ、解像度の制限に応じて、ブラウザにローカルで行われます。"
      ],
      "faq": [
        {
          "question": "サーバにアップロードした画像はありますか?",
          "answer": "いいえ。画像は、アップロードせずにブラウザで直接閲覧、検査、清掃およびダウンロードされます。結果は永久に保存されません。"
        },
        {
          "question": "除去EXIFメタデータは画像の品質を低下させる?",
          "answer": "いいえ。サポートされているメタデータクリーンアップは、画像ピクセルを再エンコードしないため、損失のない圧縮を導入しません。 ファイルサイズは変更される可能性があり、必要なオリエンテーション情報は保存されます。"
        },
        {
          "question": "GPS座標や撮影日が見えないのはなぜですか?",
          "answer": "一部の画像には、これらのフィールドは含まれていませんが、他のメタデータ構造を使用しており、確実に解析できません。このツールは、実際に識別できる情報のみを表示します。"
        },
        {
          "question": "ツールは、すべての個人情報を削除しますか?",
          "answer": "いいえ。 認識可能なEXIFとGPS情報を含む、サポートされている一般的なソースメタデータを削除しますが、画像自体に埋め込まれたすべての未知のプライベートフィールド、隠れた詳細または情報の除去を保証することはできません。 安全に清掃できないファイルは明示的に拒否されます。"
        }
      ]
    },
    "ko": {
      "title": "온라인 EXIF 보기 및 메타데이터 제거 | Tool4Furry",
      "description": "JPEG, PNG, WebP의 EXIF, 카메라, 날짜와 GPS 정보를 봅니다. 픽셀을 다시 인코딩하지 않고 지원되는 민감한 메타데이터를 일괄 제거한 뒤 이미지나 ZIP으로 저장하세요.",
      "h1": "EXIF 메타데이터",
      "intro": "이미지에 어떤 정보가 들어 있는지 확인하고 작품을 공유하기 전에 필요 없는 메타데이터를 제거하세요.",
      "headings": {
        "steps": "사용 방법",
        "limitations": "지원된 체재 & 제한",
        "faq": "자주 묻는 질문"
      },
      "steps": [
        "**이미지 추가:** 이미지나 폴더를 선택해 여러 JPEG, PNG, WebP를 불러오세요.",
        "**메타데이터 확인:** 파일을 선택해 카메라, 날짜, GPS 등 인식된 정보와 민감할 수 있는 항목을 확인하세요.",
        "**제거 및 다운로드:** 개별 파일이나 일괄 파일의 메타데이터를 제거하고 변경 내용을 확인하세요. 각각의 이미지 또는 ZIP으로 저장할 수 있습니다."
      ],
      "limitations": [
        "정적 JPEG, PNG, WebP 이미지를 지원합니다. AVIF 메타데이터의 무손실 제거, 움직이는 이미지와 일부 특수 형식은 지원하지 않습니다.",
        "안전하게 인식하고 처리할 수 있는 원본 메타데이터를 제거합니다. 필요한 방향 정보와 지원되는 색상 정보는 남을 수 있습니다. 모든 숨은 정보의 완전한 제거를 보장하지는 않습니다.",
        "정리 과정에서 이미지 픽셀을 다시 인코딩하거나 원본 파일을 수정하지 않습니다. 브라우저에서 처리하며 기기에 따른 파일 수, 파일 크기, 해상도 한도가 적용됩니다."
      ],
      "faq": [
        {
          "question": "이미지가 서버로 업로드되나요?",
          "answer": "아니요. 이미지 읽기, 검사, 메타데이터 정리와 다운로드는 업로드 없이 브라우저에서 이루어집니다. 결과를 영구 저장하지 않습니다."
        },
        {
          "question": "EXIF 메타데이터를 제거하면 이미지 품질이 낮아지나요?",
          "answer": "아니요. 지원되는 메타데이터 정리는 픽셀을 다시 인코딩하지 않으므로 손실 압축이 추가되지 않습니다. 파일 크기는 바뀔 수 있고 필요한 방향 정보는 보존될 수 있습니다."
        },
        {
          "question": "GPS 좌표나 촬영 날짜가 표시되지 않는 이유는 무엇인가요?",
          "answer": "일부 이미지에는 해당 항목이 없거나, 안정적으로 읽을 수 없는 메타데이터 구조를 사용합니다. 실제로 식별할 수 있는 정보만 표시합니다."
        },
        {
          "question": "개인정보가 모두 제거되나요?",
          "answer": "아니요. 인식 가능한 EXIF 및 GPS 정보를 비롯한 일반 메타데이터를 제거하지만, 알 수 없는 개인 정보 항목, 숨은 정보나 이미지 자체의 내용을 모두 지우지는 못합니다. 안전하게 정리할 수 없는 파일은 거부합니다."
        }
      ]
    },
    "es": {
      "title": "Metadatos EXIF en línea – Consultar y limpiar metadatos de imágenes | Tool4Furry",
      "description": "Consulta los datos EXIF y elimina los metadatos compatibles de varias imágenes.",
      "h1": "Metadatos EXIF",
      "intro": "Vea la información que sus imágenes llevan y eliminan los metadatos no deseados antes de compartir su trabajo.",
      "headings": {
        "steps": "Cómo se usa",
        "limitations": "Compatibilidad y límites",
        "faq": "Preguntas frecuentes"
      },
      "steps": [
        "**Agregar imágenes** Elija imágenes o una carpeta para importar múltiples JPEG, PNG o WebP archivos.",
        "**Inspect metadatos** Seleccione un archivo para ver la cámara reconocible, fecha, GPS y otros campos de metadatos, incluyendo detalles potencialmente privados.",
        "**Limpiar y descargar** Eliminar metadatos de archivos individuales o de todo el lote, revisar los cambios y descargar imágenes limpias por separado o como un ZIP."
      ],
      "limitations": [
        "Admite imágenes estáticas JPEG, PNG y WebP sin pérdidas AVIF limpieza de metadatos, imágenes animadas y algunos formatos especializados no son compatibles.",
        "Sólo se eliminan los metadatos de origen que pueden ser reconocidos y procesados de forma segura. Se puede mantener la orientación necesaria y la información de color apoyada.",
        "La limpieza no re-codifica los píxeles de imagen ni modifica los archivos originales. El procesamiento ocurre localmente en su navegador, sujeto a la cuenta de archivo del dispositivo, tamaño y límites de resolución."
      ],
      "faq": [
        {
          "question": "¿Mis imágenes están subidas a un servidor?",
          "answer": "No. Las imágenes se leen, inspeccionan, limpian y descargan directamente en su navegador sin subirlas. Los resultados no se almacenan permanentemente."
        },
        {
          "question": "¿La eliminación de metadatos EXIF reduce la calidad de imagen?",
          "answer": "No. La limpieza de metadatos soportados no re-codifica los píxeles de imagen, por lo que no introduce ninguna compresión perdida. Los tamaños de los archivos pueden cambiar, y la información de orientación necesaria puede ser preservada."
        },
        {
          "question": "¿Por qué no puedo ver coordenadas GPS o la fecha tomada?",
          "answer": "Algunas imágenes no contienen estos campos, mientras que otras utilizan estructuras de metadatos que no pueden ser analizados fiablemente. La herramienta sólo muestra información que puede identificar."
        },
        {
          "question": "¿La herramienta elimina toda la información privada?",
          "answer": "No. Elimina los metadatos de fuentes comunes soportados, incluyendo información reconocible EXIF y GPS, pero no puede garantizar la eliminación de cada campo privado desconocido, detalles o información oculta incrustada en la imagen misma. Los archivos que no pueden ser limpiados de forma segura son explícitamente rechazados."
        }
      ]
    },
    "pt-BR": {
      "title": "Visualizar e remover metadados EXIF em lote | Tool4Furry",
      "description": "Veja metadados EXIF, câmera, data e GPS de JPEG, PNG e WebP. Remova metadados privados compatíveis sem recodificar pixels e baixe imagens ou ZIP.",
      "h1": "Metadados EXIF",
      "intro": "Confira quais informações suas imagens carregam e remova metadados indesejados antes de compartilhar seu trabalho.",
      "headings": {
        "steps": "Como usar",
        "limitations": "Formatos e limitações",
        "faq": "Perguntas frequentes"
      },
      "steps": [
        "**Adicionar imagens** Escolha imagens ou uma pasta para importar vários arquivos JPEG, PNG ou WebP.",
        "**Inspecção de metadados** Selecione um arquivo para visualizar câmera reconhecível, data, GPS e outros campos de metadados, incluindo detalhes potencialmente privados.",
        "**Limpeza e download** Retire metadados de arquivos individuais ou do lote inteiro, revise as alterações e baixe imagens limpas separadamente ou como um ZIP."
      ],
      "limitations": [
        "Suporta imagens estáticas JPEG, PNG e WebP. limpeza de metadados AVIF sem perda, imagens animadas e alguns formatos especializados não são suportados.",
        "Somente os metadados de origem que podem ser reconhecidos e processados com segurança são removidos. A orientação necessária e as informações de cor suportadas podem permanecer. A remoção completa de todas as informações ocultas não pode ser garantida.",
        "A limpeza não recodifica pixels de imagem ou modifica seus arquivos originais. O processamento ocorre localmente no seu navegador, sujeito ao número de arquivos do dispositivo, tamanho e limites de resolução."
      ],
      "faq": [
        {
          "question": "As minhas imagens são carregadas num servidor?",
          "answer": "Não. As imagens são lidas, inspecionadas, limpas e baixadas diretamente no seu navegador sem carregá-las. Os resultados não são armazenados permanentemente."
        },
        {
          "question": "A remoção de metadados EXIF reduz a qualidade da imagem?",
          "answer": "Não. A limpeza de metadados suportada não recodifica pixels de imagem, por isso não introduz compressão de perdas. Os tamanhos de arquivos podem mudar e as informações de orientação necessárias podem ser preservadas."
        },
        {
          "question": "Porque é que não consigo ver as coordenadas do GPS ou a data?",
          "answer": "Algumas imagens não contêm esses campos. Outras usam estruturas de metadados que não podem ser interpretadas com segurança. A ferramenta exibe apenas as informações identificadas."
        },
        {
          "question": "A ferramenta remove todas as informações privadas?",
          "answer": "Não. Elimina os metadados de fonte comum suportados, incluindo informações reconhecíveis EXIF e GPS, mas não pode garantir a remoção de todos os campos privados desconhecidos, detalhes ocultos ou informações incorporadas na própria imagem."
        }
      ]
    },
    "de": {
      "title": "EXIF-Metadaten online ansehen und entfernen | Tool4Furry",
      "description": "Prüfe EXIF-, Kamera-, Datums- und GPS-Daten in JPEG-, PNG- und WebP-Bildern. Entferne unterstützte private Metadaten im Stapel ohne erneute Pixelkodierung und speichere Bilder oder ein ZIP.",
      "h1": "EXIF-Metadaten",
      "intro": "Sieh nach, welche Informationen deine Bilder enthalten und entferne unerwünschte Metadaten vor dem Teilen.",
      "headings": {
        "steps": "So funktioniert’s",
        "limitations": "Unterstützte Formate und Grenzen",
        "faq": "Häufige Fragen"
      },
      "steps": [
        "**Bilder hinzufügen** Wähle Bilder oder einen Ordner mit JPEG-, PNG- oder WebP-Dateien.",
        "**Metadaten prüfen** Wähle eine Datei und sieh lesbare Kamera-, Datums-, GPS- und andere Felder an. Darunter können private Angaben sein.",
        "**Bereinigen und herunterladen** Entferne Metadaten einzeln oder im Stapel. Prüfe die Änderungen und lade Bilder einzeln oder als ZIP herunter."
      ],
      "limitations": [
        "Unterstützt statische JPEG-, PNG- und WebP-Bilder. Verlustfreie AVIF-Metadatenbereinigung, Animationen und manche Sonderformate werden nicht unterstützt.",
        "Es werden nur Quellmetadaten entfernt, die sicher erkannt und verarbeitet werden können. Notwendige Ausrichtungs- und unterstützte Farbinformationen können erhalten bleiben. Die Entfernung aller verborgenen Angaben ist nicht garantiert.",
        "Die Bereinigung kodiert Bildpixel nicht erneut und verändert die Originaldateien nicht. Sie läuft lokal im Browser und unterliegt Gerätelimits für Dateianzahl, Größe und Auflösung."
      ],
      "faq": [
        {
          "question": "Werden meine Bilder auf einen Server hochgeladen?",
          "answer": "Nein. Dateien werden im Browser gelesen, geprüft, bereinigt und heruntergeladen. Ergebnisse werden nicht dauerhaft gespeichert."
        },
        {
          "question": "Verringert das Entfernen von EXIF-Metadaten die Bildqualität?",
          "answer": "Nein, bei unterstützten Dateien bleiben die Pixel unverändert. Es findet keine verlustbehaftete Neukodierung statt. Die Dateigröße kann sich ändern und notwendige Ausrichtungsinformationen können erhalten bleiben."
        },
        {
          "question": "Warum werden GPS-Koordinaten oder Aufnahmedatum nicht angezeigt?",
          "answer": "Einige Bilder enthalten diese Felder nicht. Andere haben Metadatenstrukturen, die sich nicht zuverlässig lesen lassen. Das Tool zeigt nur erkannte Angaben."
        },
        {
          "question": "Entfernt das Tool alle privaten Informationen?",
          "answer": "Es entfernt unterstützte gängige Quellmetadaten, darunter erkannte EXIF- und GPS-Angaben. Für unbekannte Felder, versteckte Details oder im Bild selbst eingebettete Informationen kann es keine vollständige Entfernung garantieren. Dateien, die sich nicht sicher bereinigen lassen, werden abgelehnt."
        }
      ]
    },
    "fr": {
      "title": "Lire et supprimer les métadonnées EXIF d’images en ligne | Tool4Furry",
      "description": "Consultez les métadonnées des images prises en charge et nettoyez plusieurs fichiers dans le navigateur. Vérifiez les résultats avant de les partager.",
      "h1": "Métadonnées EXIF",
      "intro": "Consultez les informations contenues dans vos images et supprimez les métadonnées indésirables avant de les partager.",
      "headings": {
        "steps": "Mode d’emploi",
        "limitations": "Formats pris en charge et limites",
        "faq": "Questions fréquentes"
      },
      "steps": [
        "**Ajouter des images** Choisissez des images ou un dossier pour importer plusieurs fichiers JPEG, PNG ou WebP.",
        "**Inspecter les métadonnées** Sélectionnez un fichier pour afficher la caméra, la date, le GPS et d’autres champs de métadonnées reconnaissables, y compris les détails potentiellement privés.",
        "**Nettoyage et téléchargement** Retirez les métadonnées des fichiers individuels ou de l’ensemble du lot, examinez les modifications et téléchargez les images nettoyées séparément ou sous forme de ZIP."
      ],
      "limitations": [
        "Prend en charge les images statiques JPEG, PNG et WebP. Le nettoyage des métadonnées AVIF sans perte, les images animées et certains formats spécialisés ne sont pas pris en charge.",
        "Seules les métadonnées de source qui peuvent être reconnues et traitées en toute sécurité sont supprimées. Les informations d’orientation et de couleur nécessaires peuvent rester. La suppression complète de toutes les informations cachées ne peut être garantie.",
        "Le nettoyage ne recode pas les pixels d’image ou ne modifie pas vos fichiers originaux. Le traitement se fait localement dans votre navigateur, sous réserve du nombre de fichiers de l’appareil, des limites de taille et de résolution."
      ],
      "faq": [
        {
          "question": "Mes images sont-elles envoyées à un serveur ?",
          "answer": "Les images sont lues, inspectées, nettoyées et téléchargées directement dans votre navigateur sans les envoyer à un serveur. Les résultats ne sont pas stockés de façon permanente."
        },
        {
          "question": "La suppression des métadonnées EXIF réduit-elle la qualité de l’image ?",
          "answer": "Non. Le nettoyage de métadonnées pris en charge ne recode pas les pixels d’image, il n’introduit donc pas de compression à perte. Les tailles des fichiers peuvent changer et les informations d’orientation nécessaires peuvent être conservées."
        },
        {
          "question": "Pourquoi je ne peux pas voir les coordonnées GPS ou la date prise ?",
          "answer": "Certaines images ne contiennent pas ces champs, tandis que d’autres utilisent des structures de métadonnées qui ne peuvent pas être analysées de manière fiable. L’outil n’affiche que des informations qu’il peut réellement identifier."
        },
        {
          "question": "L’outil supprime-t-il toutes les informations privées ?",
          "answer": "Il supprime les métadonnées de source commune prises en charge, y compris les informations EXIF et GPS reconnaissables, mais ne peut garantir la suppression de tous les champs privés inconnus, détails cachés ou informations intégrées à l’image elle-même. Les fichiers qui ne peuvent pas être nettoyés en toute sécurité sont explicitement rejetés."
        }
      ]
    }
  },
  "file-hash": {
    "zh-Hant": {
      "title": "線上檔案雜湊計算器 - MD5、SHA-256 與批次驗證 | Tool4Furry",
      "description": "免費線上計算檔案 MD5、SHA-1、SHA-256、SHA-512 和 CRC32。支援批次檔案自動校驗、即時進度、雜湊比對、複製結果和 TXT 下載，全部在瀏覽器本機完成。",
      "h1": "檔案雜湊",
      "intro": "拖入檔案，即刻計算雜湊值。支援常用演算法、批次處理與完整性比對，無需上傳檔案。",
      "steps": [
        "**新增檔案：** 選擇或拖入需要校驗的檔案，可一次新增多個，也可繼續追加。",
        "**選擇演算法：** 預設使用 MD5，也可以選擇 SHA-1、SHA-256、SHA-512 或 CRC32。檔案新增後自動計算，切換演算法後自動重新計算。",
        "**檢視與比對：** 在檔案列表中檢視各項進度和結果。選擇檔案後，可以複製完整雜湊，也可以輸入已有校驗值進行比對。",
        "**複製或匯出：** 複製單個檔案雜湊，或將已完成的批次結果複製、下載為 TXT 清單。"
      ],
      "limitations": [
        "支援 MD5、SHA-1、SHA-256、SHA-512 和 CRC32 五種演算法。預設 MD5，可隨時切換。",
        "支援多檔案自動計算和追加任務。目前使用單 Worker 按順序處理檔案，提供逐項進度、取消及重試。",
        "使用分塊讀取處理檔案，不再設定舊的 32 MiB 固定大小限制。實際處理能力取決於瀏覽器檔案讀取、Worker/WebAssembly、裝置效能及資源情況。",
        "支援為單個檔案輸入預期雜湊並比較；輸入格式需要符合目前演算法的十六進位制長度。比較不區分大小寫。",
        "批次複製與 TXT 下載僅包含目前演算法下已完成的結果。失敗、取消或尚未完成的檔案不會被當成成功結果匯出。",
        "MD5 和 SHA-1 不適合抵抗惡意碰撞，CRC32 屬於非密碼學校驗和。雜湊值不能單獨證明檔案來源可信。檔案在瀏覽器本機處理，不上傳或持久儲存。"
      ],
      "faq": [
        {
          "question": "MD5 和 SHA-256 有什麼區別？",
          "answer": "它們都是根據檔案內容計算摘要的方法。MD5 常用於傳統下載校驗和檔案對照，但已不適合需要抗碰撞安全性的場景。對安全性要求較高的完整性校驗，建議使用來自可信來源的 SHA-256 校驗值。"
        },
        {
          "question": "可以同時計算多個檔案嗎？",
          "answer": "可以。一次選擇多個檔案後，工具會自動逐項計算並顯示進度。也可以繼續新增檔案，或切換演算法重新計算，無需手動逐個啟動。"
        },
        {
          "question": "如何判斷下載的檔案是否一致？",
          "answer": "選擇檔案並計算相應演算法的雜湊，然後在「雜湊比對」中輸入可信來源提供的校驗值。比對時顯示綠色狀態圖示，不比對時顯示紅色狀態圖示。比對不代表檔案來源已經獲得身份認證。"
        },
        {
          "question": "檔案會上傳到伺服器嗎？",
          "answer": "不會。工具在目前瀏覽器中分塊讀取檔案並計算摘要。檔案內容不會上傳到 Tool4Furry，也不會由本站持久儲存。TXT 結果僅在使用者主動下載時產生。"
        }
      ]
    },
    "ja": {
      "title": "オンラインファイルハッシュ計算 - MD5・SHA・CRC32 | Tool4Furry",
      "description": "複数ファイルの MD5、SHA-1、SHA-256、SHA-512、CRC32 を計算します。ハッシュ値の比較やコピー、TXT 一覧のダウンロードに対応し、アップロードは不要です。",
      "h1": "ファイルハッシュ計算",
      "intro": "ファイルをドロップするとハッシュ値を自動で計算します。アルゴリズムを選び、結果を比較したり一覧で出力したりできます。ファイルのアップロードは不要です。",
      "steps": [
        "**ファイルを追加** 1つ以上のファイルを選択またはドロップします。 必要なときに追加ファイルを追加します。",
        "**アルゴリズムの選択** MD5 はデフォルトで選択されます。 SHA-1、SHA-256、SHA-512またはCRC32に切り替えることができます。 ファイルは自動的にハッシュされます。",
        "**レビューと比較** 各ファイルの進捗状況とチェックサムを表示します。ファイルを選択して、ハッシュ全体をコピーするか、期待値と比較します。",
        "**コピーまたはエクスポート** 個々のハッシュをコピーするか、完了した結果のTXTリストをダウンロードしてください。"
      ],
      "limitations": [
        "サポートMD5、SHA-1、SHA-256、SHA-512およびCRC32。MD5はデフォルトのアルゴリズムです。",
        "複数のファイルを追加し、自動的に処理することができます。 1つのワーカーは、ファイルの進捗状況、キャンセル、および再試行で順次タスクを処理します。",
        "ファイルは、以前の固定32のMiB制限なしでチャンクで読み込まれます。 実用的な容量は、ブラウザファイルアクセス、ワーカー/WebAssemblyのサポート、利用可能なリソースおよびデバイスパフォーマンスに依存します。",
        "選択した方式に合った桁数の 16 進数を入力して、ファイルのハッシュ値と比較できます。英字の大文字と小文字は区別しません。",
        "バッチのコピーとTXTエクスポートには、現在のアルゴリズムのみの完全なチェックサムが含まれています。 保留、取り消し、失敗した項目は、成功した結果としてサイレントに含まれていません。",
        "MD5 および SHA-1 は、衝突耐性のあるセキュリティアプリケーションに適していないため、CRC32 は暗号化されていません。 マッチングチェックサムは、独立してファイルソースを認証しません。 ファイルはアップロードまたは永続的なストレージなしでブラウザに滞在します。"
      ],
      "faq": [
        {
          "question": "MD5とSHA-256の違いは何ですか?",
          "answer": "両方とも、ファイルコンテンツからダイジェストを生成します。 MD5 一般的にレガシーのダウンロードチェックや比較に使用されますが、衝突耐性のセキュリティ使用には適していません。 セキュリティに敏感な整合性をチェックするには、信頼できるソースから得られたSHA-256チェックサムを好む。"
        },
        {
          "question": "複数のファイルに対してチェックサムを計算できますか?",
          "answer": "はい。一度に複数のファイルを追加し、ツールは各チェックサムを自動的に計算します。各計算を手動で開始することなく、より多くのファイルを追加したり、アルゴリズムを切り替えたりすることができます。"
        },
        {
          "question": "ファイルのチェックサムを比較するにはどうすればよいですか?",
          "answer": "ファイルを選択し、比較ハッシュフィールドに信頼できる参照チェックサムを入力します。緑色のインジケーターは値の一致を意味します。赤のインジケーターは、彼らが異なることを意味します。マッチする値は、ファイルの起源を認証しません。"
        },
        {
          "question": "アップロードしたファイルはありますか?",
          "answer": "いいえ。ファイルは、ブラウザにローカルでチャンクとハッシュされた状態で読み込まれます。Tool4Furryは、コンテンツをアップロードまたは永続的に保存しません。 結果をダウンロードする場合は、TXTファイルが生成されます。"
        }
      ]
    },
    "ko": {
      "title": "파일 해시 계산 및 검증 · MD5, SHA-256 등 | Tool4Furry",
      "description": "여러 파일의 MD5, SHA-1, SHA-256, SHA-512, CRC32 값을 계산합니다. 업로드 없이 비교하거나 복사하고 TXT 목록으로 저장하세요.",
      "h1": "파일 해시 계산기",
      "intro": "파일을 끌어 놓으면 체크섬을 계산합니다. 알고리즘을 선택해 결과를 비교하거나 목록으로 내보내세요.",
      "steps": [
        "**파일 추가:** 파일을 하나 이상 선택하거나 끌어 놓으세요. 필요할 때 더 추가할 수 있습니다.",
        "**알고리즘 선택:** 기본값은 MD5입니다. SHA-1, SHA-256, SHA-512 또는 CRC32로 바꿀 수 있습니다. 계산은 자동으로 진행됩니다.",
        "**결과 확인 및 비교:** 파일별 진행 상태와 전체 해시를 보세요. 파일을 선택해 해시를 복사하거나 예상값과 비교할 수 있습니다.",
        "**복사 또는 내보내기:** 개별 해시를 복사하거나 완료된 결과를 TXT 목록으로 저장하세요."
      ],
      "limitations": [
        "지원 MD5, SHA-1, SHA-256, SHA-512 및 CRC32. MD5는 기본 알고리즘입니다.",
        "여러 파일이 자동으로 추가되고 처리될 수 있습니다. 단일 작업자는 per-file 진행, 취소 및 재발행으로 작업을 순차적으로 처리합니다.",
        "파일은 이전 고정 32 MiB 제한없이 펑크에 읽습니다. 실제 용량은 브라우저 파일 액세스, Worker / WebAssembly 지원, 사용 가능한 리소스 및 장치 성능에 따라 다릅니다.",
        "선택된 알고리즘을 위한 정확한 길이의 예상된 hexadecimal 값에 대한 개별 해시 비교. 비교는 case-insensitive입니다.",
        "일괄 복사 및 TXT 내보내기에는 현재 알고리즘으로 계산을 마친 체크섬만 포함됩니다. 대기 중이거나 취소되거나 실패한 항목은 성공한 결과로 포함되지 않습니다.",
        "MD5와 SHA-1은 충돌 저항성이 필요한 보안 용도에 적합하지 않으며 CRC32는 암호학적 체크섬이 아닙니다. 체크섬이 일치하더라도 파일 출처를 인증할 수는 없습니다. 파일은 브라우저에서 처리하며 업로드하거나 영구 저장하지 않습니다."
      ],
      "faq": [
        {
          "question": "MD5와 SHA-256은 어떻게 다른가요?",
          "answer": "두 알고리즘 모두 파일 내용에서 해시값을 계산합니다. MD5는 기존 다운로드 검사와 비교에 흔히 쓰이지만 충돌 저항성이 필요한 보안 용도에는 적합하지 않습니다. 보안이 중요한 무결성 검사에는 신뢰할 수 있는 출처의 SHA-256 체크섬을 사용하세요."
        },
        {
          "question": "여러 파일의 체크섬을 계산할 수 있나요?",
          "answer": "예. 한 번에 여러 파일을 추가하고 도구는 자동으로 각 체크섬을 계산합니다. 수동으로 각 계산을 시작하지 않고 파일이나 스위치 알고리즘을 추가할 수 있습니다."
        },
        {
          "question": "파일의 체크섬을 어떻게 비교하나요?",
          "answer": "파일을 선택하고 신뢰할 수 있는 기준 체크섬을 해시 비교란에 입력하세요. 녹색은 일치, 빨간색은 불일치입니다. 값이 같더라도 파일 출처를 인증하는 것은 아닙니다."
        },
        {
          "question": "파일이 서버로 업로드되나요?",
          "answer": "아니요. 파일을 작은 단위로 읽어 브라우저에서 해시를 계산합니다. Tool4Furry는 파일 내용을 업로드하거나 영구 저장하지 않습니다. TXT 파일은 결과 다운로드를 선택할 때만 생성합니다."
        }
      ]
    },
    "es": {
      "title": "Hash de archivos en línea – MD5, SHA y CRC32 en el navegador | Tool4Furry",
      "description": "Calcula y compara sumas de verificación de archivos y exporta los resultados.",
      "h1": "Hash de archivos",
      "intro": "Suelte los archivos para calcular sus cheques automáticamente. Elija un algoritmo, compare los resultados y exporte una lista sin subir nada.",
      "steps": [
        "**Agregar archivos** Elija o suelte uno o más archivos. Agregue archivos adicionales cuando necesite.",
        "**Elija un algoritmo** MD5 se selecciona por defecto. Se puede cambiar a SHA-1, SHA-256, SHA-512 o CRC32. Los archivos se cortan automáticamente.",
        "**Examen y comparación** Vea el progreso y la suma de comprobación de cada archivo. Seleccione un archivo para copiar su hash completo o comparelo contra un valor esperado.",
        "**Copia o exportación** Copia los hashes individuales o descarga una lista TXT de resultados completados."
      ],
      "limitations": [
        "Apoyos MD5, SHA-1, SHA-256, SHA-512 y CRC32. MD5 es el algoritmo predeterminado.",
        "Se pueden agregar y procesar múltiples archivos automáticamente. Un trabajador único maneja tareas secuencialmente con el progreso, cancelación y reingreso de los archivos por fichero.",
        "Los archivos se leen en pedazos sin el límite fijo anterior 32 MiB. Capacidad práctica depende del acceso al archivo del navegador, soporte de Worker/ WebAssembly, recursos disponibles y rendimiento del dispositivo.",
        "Compare los hashes individuales contra los valores hexadecimales esperados de la longitud correcta para el algoritmo seleccionado. Comparación es caso-insensible.",
        "Las exportaciones de copias de lotes y TXT contienen sumas de comprobación completas para el algoritmo actual solamente. Los artículos pendientes, cancelados y fallidos no se incluyen en silencio como resultados exitosos.",
        "MD5 y SHA-1 son inadecuados para aplicaciones de seguridad resistentes a colisión, y CRC32 no es criptográfico. Una suma de comprobación de coincidencia no autentica de forma independiente la fuente de un archivo. Los archivos permanecen en su navegador sin subidas ni almacenamiento persistente."
      ],
      "faq": [
        {
          "question": "¿Cuál es la diferencia entre MD5 y SHA-256?",
          "answer": "Ambos producen un digesto de contenido de archivos. MD5 se utiliza comúnmente para las comprobaciones y comparaciones de descargas heredadas, pero no es adecuado para el uso de seguridad resistente a colisiones. Para controles de integridad sensibles a la seguridad, prefiera una SHA-256 suma de comprobación obtenida de una fuente de confianza."
        },
        {
          "question": "¿Puedo calcular las sumas de comprobación para múltiples archivos?",
          "answer": "Sí. Agregue varios archivos a la vez y la herramienta calcula automáticamente cada suma de comprobación. Puede añadir más archivos o cambiar algoritmos sin iniciar cada cálculo manualmente."
        },
        {
          "question": "¿Cómo puedo comparar el chequesum de un archivo?",
          "answer": "Seleccione el archivo y introduzca una prueba de referencia confiable en el campo Comparar hash. Un indicador verde significa que los valores coinciden; un indicador rojo significa que difieren. Los valores de coincidencia por sí solos no autentican el origen del archivo."
        },
        {
          "question": "¿Están cargados mis archivos?",
          "answer": "No. Los archivos se leen en pedazos y se cortan localmente en su navegador. Tool4Furry no sube ni almacena constantemente sus contenidos. Los archivos TXT se generan sólo cuando usted elige descargar los resultados."
        }
      ]
    },
    "pt-BR": {
      "title": "Calcular hash de arquivos online com MD5 e SHA-256 | Tool4Furry",
      "description": "Calcule MD5, SHA-1, SHA-256, SHA-512 e CRC32 em lote. Compare hashes, copie os resultados ou baixe uma lista TXT sem enviar arquivos.",
      "h1": "Hash de arquivos",
      "intro": "Adicione arquivos para calcular os hashes automaticamente. Escolha o algoritmo, compare valores e exporte a lista sem enviar nada.",
      "steps": [
        "**Adicionar arquivos** Escolha ou deixe cair um ou mais arquivos. Adicione arquivos adicionais sempre que necessário.",
        "**Escolha um algoritmo.** O algoritmo padrão é MD5. Você pode selecionar SHA-1, SHA-256, SHA-512 ou CRC32. O cálculo dos hashes começa automaticamente.",
        "**Revisão e comparação** Veja o progresso e a soma de verificação de cada arquivo. Selecione um arquivo para copiar seu hash completo ou compará-lo com um valor esperado.",
        "**Copiar ou exportar** Copiar hashes individuais ou baixar uma lista TXT de resultados concluídos."
      ],
      "limitations": [
        "Suporta MD5, SHA-1, SHA-256, SHA-512 e CRC32. MD5 é o algoritmo padrão.",
        "Multiplos arquivos podem ser adicionados e processados automaticamente. Um único trabalhador lida com tarefas sequencialmente com progresso por arquivo, cancelamento e retentação.",
        "Os arquivos são lidos em pedaços sem o limite fixado anterior de 32 MiB. A capacidade prática depende do acesso ao arquivo do navegador, do suporte ao Worker/WebAssembly, dos recursos disponíveis e do desempenho do dispositivo.",
        "Compare hashes individuais com valores hexadecimais esperados do comprimento certo para o algoritmo selecionado. A comparação ignora diferenças entre maiúsculas e minúsculas.",
        "A cópia em lote e a exportação em TXT incluem apenas as somas de verificação concluídas para o algoritmo atual. Itens pendentes, cancelados ou com erro não aparecem como resultados concluídos.",
        "MD5 e SHA-1 são inadequados para aplicações de segurança resistentes a colisões, e o CRC32 não é criptográfico. Uma soma de verificação correspondente não autentica de forma independente a fonte de um arquivo. Os arquivos permanecem no seu navegador sem uploads ou armazenamento persistente."
      ],
      "faq": [
        {
          "question": "Qual é a diferença entre MD5 e SHA-256?",
          "answer": "Ambos produzem uma digestão do conteúdo do arquivo. MD5 é comumente usado para verificações e comparações de downloads antigos, mas não é adequado para uso de segurança resistente a colisões. Para verificações de integridade sensíveis à segurança, prefira uma soma de verificação SHA-256 obtida de uma fonte confiável."
        },
        {
          "question": "Posso calcular os checksums para vários arquivos?",
          "answer": "Sim. Adicione vários arquivos ao mesmo tempo e a ferramenta calcula automaticamente cada checksum. Você pode adicionar mais arquivos ou mudar de algoritmos sem iniciar cada cálculo manualmente."
        },
        {
          "question": "Como posso comparar a soma de cheques de um arquivo?",
          "answer": "Selecione o arquivo e insira uma soma de verificação de referência confiável no campo de hash Comparar. Um indicador verde significa que os valores correspondem; um indicador vermelho significa que eles são diferentes. Os valores correspondentes sozinhos não autenticam a origem do arquivo."
        },
        {
          "question": "Os meus arquivos estão carregados?",
          "answer": "Não. Os arquivos são lidos em pedaços e hashados localmente no seu navegador. Tool4Furry não carrega ou armazena persistentemente o seu conteúdo. Arquivos TXT são gerados apenas quando você escolhe baixar os resultados."
        }
      ]
    },
    "de": {
      "title": "Datei-Hashes online berechnen – MD5, SHA und CRC32 | Tool4Furry",
      "description": "Berechne MD5-, SHA-1-, SHA-256-, SHA-512- und CRC32-Prüfsummen für mehrere Dateien. Vergleiche Werte, kopiere sie oder speichere eine TXT-Liste ohne Upload.",
      "h1": "Datei-Hash berechnen",
      "intro": "Ziehe deine Dateien in das Tool, um ihre Prüfsummen zu berechnen. Wähle einen Algorithmus, vergleiche die Werte und exportiere eine Liste.",
      "steps": [
        "**Dateien hinzufügen** Wähle eine oder mehrere Dateien aus oder ziehe sie in den Arbeitsbereich. Weitere Dateien kannst du jederzeit ergänzen.",
        "**Algorithmus auswählen** Standardmäßig ist MD5 aktiv. Du kannst zu SHA-1, SHA-256, SHA-512 oder CRC32 wechseln. Die Berechnung startet automatisch.",
        "**Prüfen und vergleichen** Sieh dir den Fortschritt und die Prüfsumme je Datei an. Wähle eine Datei, um ihren Hash zu kopieren oder mit einem erwarteten Wert zu vergleichen.",
        "**Kopieren oder exportieren** Kopiere einzelne Hashes oder speichere abgeschlossene Ergebnisse als TXT-Liste."
      ],
      "limitations": [
        "Unterstützt MD5, SHA-1, SHA-256, SHA-512 und CRC32. MD5 ist voreingestellt.",
        "Mehrere Dateien können hinzugefügt und automatisch verarbeitet werden. Ein Worker bearbeitet sie nacheinander. Fortschritt, Abbruch und Wiederholung gibt es pro Datei.",
        "Dateien werden abschnittsweise gelesen. Die frühere feste Grenze von 32 MiB gilt nicht mehr. Die Kapazität hängt vom Dateizugriff, Worker- und WebAssembly-Support, den verfügbaren Ressourcen und der Geräteleistung ab.",
        "Vergleiche einzelne Hashes mit hexadezimalen Referenzwerten der zum Algorithmus passenden Länge. Groß- und Kleinschreibung spielen dabei keine Rolle.",
        "Beim Kopieren mehrerer Werte und beim TXT-Export zählen nur abgeschlossene Ergebnisse des aktuellen Algorithmus. Ausstehende, abgebrochene oder fehlgeschlagene Aufgaben erscheinen nicht als erfolgreiche Ergebnisse.",
        "MD5 und SHA-1 eignen sich nicht für Sicherheitsanwendungen, die Kollisionsresistenz erfordern. CRC32 ist nicht kryptografisch. Eine übereinstimmende Prüfsumme belegt für sich allein nicht die Herkunft einer Datei. Die Dateien bleiben ohne Upload oder dauerhafte Speicherung im Browser."
      ],
      "faq": [
        {
          "question": "Worin unterscheiden sich MD5 und SHA-256?",
          "answer": "Beide berechnen aus dem Dateiinhalt einen Hash. MD5 wird für ältere Downloadprüfungen und Vergleiche verwendet. Für kollisionsresistente Sicherheitszwecke eignet es sich nicht. Verwende für sicherheitsrelevante Integritätsprüfungen eine SHA-256-Prüfsumme aus einer vertrauenswürdigen Quelle."
        },
        {
          "question": "Kann ich Prüfsummen für mehrere Dateien berechnen?",
          "answer": "Ja. Füge mehrere Dateien hinzu, damit das Tool die Prüfsummen automatisch berechnet. Du kannst weitere Dateien ergänzen oder den Algorithmus wechseln, ohne jede Berechnung einzeln anzustoßen."
        },
        {
          "question": "Wie vergleiche ich die Prüfsumme einer Datei?",
          "answer": "Wähle die Datei und gib unter „Hash vergleichen“ einen vertrauenswürdigen Referenzwert ein. Grün zeigt Übereinstimmung an, Rot einen Unterschied. Gleiche Werte allein belegen die Herkunft der Datei nicht."
        },
        {
          "question": "Werden meine Dateien hochgeladen?",
          "answer": "Nein. Dein Browser liest die Dateien abschnittsweise und berechnet die Werte lokal. Tool4Furry lädt keine Dateiinhalte hoch und speichert sie nicht dauerhaft. Die TXT-Datei entsteht erst beim Export."
        }
      ]
    },
    "fr": {
      "title": "Calculer les empreintes MD5 et SHA-256 de fichiers en ligne | Tool4Furry",
      "description": "Calculez et comparez des empreintes de fichiers en lot, dont MD5 et SHA-256, directement dans le navigateur.",
      "h1": "Calcul d’empreintes de fichiers",
      "intro": "Déposez vos fichiers pour calculer automatiquement leurs empreintes. Choisissez un algorithme, comparez les résultats et exportez une liste, sans envoyer vos fichiers à un serveur.",
      "steps": [
        "**Ajouter des fichiers** Choisissez ou laissez tomber un ou plusieurs fichiers. Ajoutez des fichiers supplémentaires chaque fois que vous en avez besoin.",
        "**Choisissez un algorithme** MD5 est sélectionné par défaut. Vous pouvez passer à SHA-1, SHA-256, SHA-512 ou CRC32. Les fichiers sont empreintesés automatiquement.",
        "**Révision et comparaison** Voir l’état d’avancement et la somme de contrôle de chaque fichier. Sélectionnez un fichier pour copier son empreintes complet ou le comparer à une valeur attendue.",
        "**Copie ou exportation** Copiez les empreintes individuels ou téléchargez une liste TXT des résultats complétés."
      ],
      "limitations": [
        "Il prend en charge MD5, SHA-1, SHA-256, SHA-512 et CRC32. MD5 est l’algorithme par défaut.",
        "Plusieurs fichiers peuvent être ajoutés et traités automatiquement. Un seul travailleur gère les tâches de manière séquentielle avec progression par fichier, annulation et réessayer.",
        "Les fichiers sont lus en morceaux sans la limite précédemment fixée de 32 MiB. La capacité pratique dépend de l’accès aux fichiers du navigateur, du support Worker/WebAssembly, des ressources disponibles et des performances de l’appareil.",
        "Comparez les empreintes individuels avec les valeurs hexadécimales attendues de la longueur correcte pour l’algorithme sélectionné. La comparaison est insensible aux cas.",
        "Les copies de lots et les exportations de TXT ne contiennent que des sumes de contrôle complétées pour l’algorithme actuel. Les articles en attente, annulés et ratés ne sont pas inclus silencieusement comme résultats réussis.",
        "MD5 et SHA-1 ne conviennent pas aux applications de sécurité résistantes aux collisions, et CRC32 n’est pas cryptographique. Une somme de contrôle correspondante n’a pas une authentification indépendante de la source d’un fichier. Les fichiers restent dans votre navigateur sans envoi à un serveur ni stockage permanent."
      ],
      "faq": [
        {
          "question": "Quelle est la différence entre MD5 et SHA-256 ?",
          "answer": "Les deux produisent un digeste à partir du contenu du dossier. MD5 est couramment utilisé pour les vérifications et les comparaisons de téléchargements antérieurs, mais il n’est pas adapté à l’utilisation de la sécurité résistante aux collisions. Pour les contrôles d’intégrité sensibles à la sécurité, préférer une somme de contrôle SHA-256 obtenue d’une source fiable."
        },
        {
          "question": "Puis-je calculer les montants pour plusieurs fichiers ?",
          "answer": "- Oui, c’est vrai. Ajoutez plusieurs fichiers à la fois et l’outil calcule automatiquement chaque somme de contrôle. Vous pouvez ajouter plus de fichiers ou changer d’algorithme sans démarrer chaque calcul manuellement."
        },
        {
          "question": "Comment comparer la somme d’un dossier ?",
          "answer": "Sélectionnez le fichier et entrez une somme de vérification de référence fiable dans le champ de hachage Comparer. Un indicateur vert signifie que les valeurs correspondent ; un indicateur rouge signifie qu’elles diffèrent. Les seules valeurs correspondantes ne permettent pas d’authentifier l’origine du fichier."
        },
        {
          "question": "Mes fichiers sont-ils envoyés à un serveur ?",
          "answer": "Non. Les fichiers sont lus par blocs et leurs empreintes sont calculées dans votre navigateur. Tool4Furry n’envoie pas leur contenu à un serveur et ne le conserve pas de façon permanente. Le fichier TXT est créé seulement si vous choisissez de télécharger les résultats."
        }
      ]
    }
  },
  "image-compressor": {
    "zh-Hant": {
      "title": "線上圖片壓縮工具 - 批次壓縮與調整檔案大小 | Tool4Furry",
      "description": "線上批次壓縮 JPEG、PNG、WebP 和受支援的靜態 AVIF 圖片。快速調整壓縮強度，或設定品質、目標大小與最長邊，預覽壓縮效果並下載圖片或 ZIP。全部在瀏覽器本機處理。",
      "h1": "圖片壓縮",
      "intro": "壓縮單張或多張圖片，比較畫質與檔案大小，滿意後再下載。",
      "steps": [
        "**新增圖片：** 選擇圖片或資料夾，一次可以處理多張圖片。",
        "**設定壓縮：** 在快速模式中選擇輸出格式和壓縮強度，或使用進階模式調整畫質、目標大小與最長邊。",
        "**預覽與下載：** 檢視每張圖片的實際大小和壓縮效果，對比原圖與結果，逐張下載或打包為 ZIP。"
      ],
      "limitations": [
        "支援 JPEG、PNG、WebP 和部分靜態 AVIF 圖片輸入；輸出支援 PNG、JPEG、WebP，以及符合裝置和尺寸限制的 AVIF。暫不支援動畫圖片和部分特殊格式。",
        "目標大小僅適用於 JPEG/WebP，不保證一定達到。PNG 不提供有損品質設定，部分圖片在重新編碼後也可能變大。",
        "圖片僅在瀏覽器本機處理，不會上傳到伺服器。檔案數量、大小和解析度受裝置限制；輸出預設清理常見來源隱私中繼資料。"
      ],
      "faq": [
        {
          "question": "可以將圖片壓縮到指定的 KB 嗎？",
          "answer": "可以在進階模式中為 JPEG 或 WebP 設定目標大小。工具會嘗試產生接近目標的檔案，但不能保證一定達到。最終會顯示實際大小和壓縮結果。"
        },
        {
          "question": "PNG 可以壓縮嗎？",
          "answer": "可以嘗試重新編碼 PNG，但不一定會得到更小的檔案。如果可以接受有失真壓縮，可主動選擇 WebP 或 JPEG。需要保留透明背景時，不建議選擇 JPEG。"
        },
        {
          "question": "壓縮後圖片反而變大怎麼辦？",
          "answer": "部分圖片重新編碼後可能變大。可以嘗試降低品質、縮小尺寸或更換輸出格式。工具會顯示實際變化，原始檔案不會被修改。"
        },
        {
          "question": "圖片會上傳到伺服器嗎？",
          "answer": "不會。圖片讀取、壓縮、預覽和下載全部在目前瀏覽器中完成，無需上傳。關閉頁面後，處理結果不會被持久儲存。"
        }
      ],
      "headings": {
        "steps": "使用步驟",
        "limitations": "支援格式與限制",
        "faq": "常見問題"
      }
    },
    "ja": {
      "title": "オンライン画像圧縮 - 品質・ファイルサイズ・解像度を調整 | Tool4Furry",
      "description": "JPEG、PNG、WebP、および対応する静止 AVIF をブラウザーで圧縮します。圧縮の強さや品質、目標サイズ、画像の寸法を調整し、結果を比較して画像や ZIP を保存できます。",
      "h1": "画像圧縮",
      "intro": "画像を 1 枚ずつ、またはまとめて圧縮し、画質とファイルサイズを比較できます。確認した結果だけダウンロードできます。",
      "headings": {
        "steps": "使い方",
        "limitations": "対応形式と制限",
        "faq": "よくある質問"
      },
      "steps": [
        "**画像の追加** 複数のファイルを一度に処理する画像またはフォルダを選択します。",
        "**圧縮を調節して下さい** 出力形式と圧縮強度をクイックモード、またはファインチューン品質、ターゲットサイズ、および最も長いサイドのアドバンストモードを選択します。",
        "**プレビューとダウンロード** 実際のファイルサイズを確認し、元のファイルを圧縮した結果と比較し、画像を個別にダウンロードするかZIPとして一緒にダウンロードしてください。"
      ],
      "limitations": [
        "サポートJPEG、PNG、WebPおよび選択された静的AVIFの入力。PNG、JPEGおよびWebP出力は、AVIF出力は、デバイスと寸法制限に応じて利用可能です。アニメーション画像といくつかの特殊なフォーマットはサポートされていません。",
        "ターゲットファイルサイズはJPEGとWebPで利用可能ですが、保証できません。 PNGには、損失の少ない品質設定がなく、一部の画像を再エンコーディングすると、サイズが増加する可能性があります。",
        "アップロードせずにブラウザで画像が完全に処理されます。 ファイル数、サイズ、解像度の制限はデバイスによって異なります。 一般的なソースプライバシーメタデータはデフォルトで削除されます。"
      ],
      "faq": [
        {
          "question": "特定のファイルサイズに画像を圧縮できますか?",
          "answer": "対象サイズJPEGまたはWebPをアドバンストモードに設定できます。このツールは、そのサイズに近づけようとしますが、結果は保証されません。実際の出力サイズは常に表示されます。"
        },
        {
          "question": "PNG 画像を圧縮できますか?",
          "answer": "PNG 結果が小さいかもしれないが、画像を再エンコードすることができます。 損失の圧縮が許容されている場合は、WebP またはJPEG を選択できます。 透明性を維持する必要がある場合は、JPEG 避けてください。"
        },
        {
          "question": "圧縮された画像が大きい場合はどうなりますか?",
          "answer": "再エンコーディング後、一部の画像は大きくなります。 より低い品質設定、小さな寸法、または別のフォーマットを試してください。 ツールは実際のサイズ変更を報告し、元のファイルを非接触に残します。"
        },
        {
          "question": "サーバにアップロードした画像はありますか?",
          "answer": "いいえ。画像は、アップロードせずにブラウザに直接読み、圧縮、プレビュー、ダウンロードされます。 結果は、ページを閉じた後に永久に保存されません。"
        }
      ]
    },
    "ko": {
      "title": "온라인 이미지 압축 · 일괄 압축 및 품질 비교 | Tool4Furry",
      "description": "브라우저에서 JPEG, PNG, WebP 및 지원되는 정적 AVIF를 압축합니다. 품질, 목표 파일 크기 또는 해상도를 설정하고 결과를 비교해 이미지나 ZIP으로 받으세요.",
      "h1": "이미지 압축",
      "intro": "이미지를 한 장 또는 여러 장 압축하고 품질과 파일 크기를 비교한 뒤 원하는 결과를 다운로드하세요.",
      "headings": {
        "steps": "사용 방법",
        "limitations": "지원된 체재 & 제한",
        "faq": "자주 묻는 질문"
      },
      "steps": [
        "**이미지 추가:** 이미지 또는 폴더를 선택해 파일을 일괄 처리하세요.",
        "**압축 조정:** 빠른 모드에서 형식과 압축 강도를 고르거나, 고급 모드에서 품질, 목표 크기와 긴 변을 조정하세요.",
        "**미리보기 및 다운로드:** 실제 파일 크기와 원본·압축본을 비교한 뒤 각각 저장하거나 ZIP으로 묶어 받으세요."
      ],
      "limitations": [
        "JPEG, PNG, WebP 및 지원되는 정적 AVIF를 불러올 수 있습니다. PNG, JPEG, WebP로 출력할 수 있으며 AVIF 출력은 기기와 크기 한도의 영향을 받습니다. 움직이는 이미지와 일부 특수 형식은 지원하지 않습니다.",
        "JPEG와 WebP는 목표 파일 크기를 설정할 수 있지만 그 크기를 보장하지는 않습니다. PNG에는 손실 품질 설정이 없으며 다시 인코딩하면 일부 이미지의 크기가 늘어날 수 있습니다.",
        "이미지는 업로드하지 않고 브라우저에서 완전히 처리됩니다. 파일 수, 크기 및 해상도 제한은 장치에 달려 있습니다. 일반적인 소스 개인 정보 보호 메타 데이터는 기본적으로 제거됩니다."
      ],
      "faq": [
        {
          "question": "지정한 파일 크기에 맞춰 이미지를 압축할 수 있나요?",
          "answer": "고급 모드에서 대상 크기를 설정할 수 있습니다 JPEG 또는 WebP. 이 도구는 그 크기에 가까운 것을 시도하지만 결과가 보장되지 않습니다. 실제 출력 크기는 항상 표시됩니다."
        },
        {
          "question": "PNG 이미지도 압축할 수 있나요?",
          "answer": "PNG를 다시 인코딩할 수 있지만 크기가 항상 줄어드는 것은 아닙니다. 손실 압축이 가능하다면 WebP나 JPEG를 선택해 보세요. 투명도를 유지해야 한다면 JPEG를 피하세요."
        },
        {
          "question": "압축 결과가 원본보다 커지면 어떻게 하나요?",
          "answer": "일부 이미지는 다시 인코딩 후 더 큽니다. 낮은 품질 설정, 작은 크기 또는 다른 형식을 사용해보십시오. 이 도구는 실제 크기 변경을보고 원래의 파일을 해제합니다."
        },
        {
          "question": "이미지가 서버로 업로드되나요?",
          "answer": "아니. 이미지는 읽고, 압축, 미리보기 및 브라우저에서 직접 다운로드하여 업로드하지 않고. 결과는 영구적으로 페이지를 닫은 후 저장되지 않습니다."
        }
      ]
    },
    "es": {
      "title": "Compresor de imágenes en línea – Compresión por lotes | Tool4Furry",
      "description": "Comprime varias imágenes y compara la calidad y el tamaño antes de descargarlas.",
      "h1": "Compresor de imágenes",
      "intro": "Compre una imagen o un lote entero, compare la calidad y el tamaño de archivo, y descargue los resultados que desee.",
      "headings": {
        "steps": "Cómo se usa",
        "limitations": "Compatibilidad y límites",
        "faq": "Preguntas frecuentes"
      },
      "steps": [
        "**Agregar imágenes** Elija imágenes o una carpeta para procesar múltiples archivos a la vez.",
        "**Ajuste la compresión** Elija un formato de salida y la fuerza de compresión en modo rápido, o calidad fina, tamaño de objetivo y lado más largo en modo avanzado.",
        "**Vista previa y descarga** Compruebe los tamaños de archivos reales, compare los originales con resultados comprimidos, y descargar imágenes individualmente o juntos como un ZIP."
      ],
      "limitations": [
        "Soportes JPEG, PNG, WebP y entradas estáticas seleccionadas AVIF. PNG, JPEG y WebP están disponibles, con AVIF sujetos a límites de dispositivo y dimensión. No se admiten imágenes animadas y algunos formatos especializados.",
        "Los tamaños de los archivos de destino están disponibles para JPEG y WebP pero no se pueden garantizar. PNG no tiene un ajuste de calidad perdedor, y re-encodificar algunas imágenes puede aumentar su tamaño.",
        "Las imágenes se procesan por completo en su navegador sin ser subidas. Los límites de la cuenta de archivos, tamaño y resolución dependen de su dispositivo."
      ],
      "faq": [
        {
          "question": "¿Puedo comprimir una imagen a un tamaño de archivo específico?",
          "answer": "Puede establecer un tamaño de objetivo para JPEG o WebP en modo Avanzado. La herramienta intenta acercarse a ese tamaño, pero el resultado no está garantizado. El tamaño real de salida siempre se muestra."
        },
        {
          "question": "¿Se pueden comprimir imágenes PNG?",
          "answer": "PNG imágenes pueden ser re-codificadas, aunque el resultado no puede ser más pequeño. Si la compresión es aceptable, puede elegir WebP o JPEG. Evite JPEG cuando necesita preservar la transparencia."
        },
        {
          "question": "¿Y si la imagen comprimida es más grande?",
          "answer": "Algunas imágenes se vuelven más grandes después de la recodificación. Pruebe un ajuste de calidad inferior, dimensiones más pequeñas u otro formato. La herramienta reporta el cambio de tamaño real y deja su archivo original intacto."
        },
        {
          "question": "¿Mis imágenes están subidas a un servidor?",
          "answer": "No. Las imágenes se leen, comprimen, previsualizan y descargan directamente en su navegador sin subirlas. Los resultados no se almacenan permanentemente después de cerrar la página."
        }
      ]
    },
    "pt-BR": {
      "title": "Comprimir imagens online e em lote | Tool4Furry",
      "description": "Comprima JPEG, PNG, WebP e AVIF estático compatível no navegador. Ajuste intensidade, qualidade, tamanho-alvo ou dimensões e baixe imagens ou ZIP.",
      "h1": "Compressor de imagens",
      "intro": "Comprima uma imagem ou um lote inteiro, compare qualidade e tamanho e baixe os resultados que preferir.",
      "headings": {
        "steps": "Como usar",
        "limitations": "Formatos e limitações",
        "faq": "Perguntas frequentes"
      },
      "steps": [
        "**Adicionar imagens** Escolha imagens ou uma pasta para processar vários arquivos ao mesmo tempo.",
        "**Ajustar a compressão** Escolha um formato de saída e força de compressão no modo rápido, ou ajuste a qualidade, tamanho do alvo e lado mais longo no modo avançado.",
        "**Confira e baixe.** Veja os tamanhos reais dos arquivos, compare as imagens originais com as versões comprimidas e baixe o resultado por imagem ou em um ZIP."
      ],
      "limitations": [
        "Suporta JPEG, PNG, WebP e selecionadas entradas estáticas AVIF. PNG, JPEG e saídas WebP estão disponíveis, com saída AVIF sujeita a limites de dispositivo e dimensão. Imagens animadas e alguns formatos especializados não são suportados.",
        "Os tamanhos de arquivos-alvo estão disponíveis para JPEG e WebP, mas não podem ser garantidos. PNG não tem configuração de qualidade de perda, e a recodificação de algumas imagens pode aumentar seu tamanho.",
        "As imagens são completamente processadas no seu navegador sem serem carregadas. O número de arquivos, tamanho e limites de resolução dependem do seu dispositivo. Os metadados de privacidade de fonte comuns são removidos por padrão."
      ],
      "faq": [
        {
          "question": "Posso comprimir uma imagem para um tamanho de arquivo específico?",
          "answer": "Você pode definir um tamanho-alvo para JPEG ou WebP no modo Avançado. A ferramenta tenta chegar perto desse tamanho, mas o resultado não é garantido. O tamanho de saída real é sempre mostrado."
        },
        {
          "question": "As imagens PNG podem ser comprimidas?",
          "answer": "As imagens PNG podem ser recodificadas, embora o resultado possa não ser menor. Se a compressão de perdas for aceitável, você pode escolher WebP ou JPEG. Evite JPEG quando precisar preservar a transparência."
        },
        {
          "question": "E se a imagem comprimida for maior?",
          "answer": "Algumas imagens tornam-se maiores após a recodificação. Tente uma configuração de qualidade menor, dimensões menores ou outro formato. A ferramenta relata a mudança de tamanho real e deixa seu arquivo original intocado."
        },
        {
          "question": "As minhas imagens são carregadas num servidor?",
          "answer": "Não. As imagens são lidas, comprimidas, visualizadas e baixadas diretamente no seu navegador sem carregá-las. Os resultados não são armazenados permanentemente após fechar a página."
        }
      ]
    },
    "de": {
      "title": "Bilder online komprimieren – einzeln oder im Stapel | Tool4Furry",
      "description": "Komprimiere JPEG, PNG, WebP und unterstützte statische AVIF-Bilder direkt im Browser. Passe Stärke, Qualität, Zielgröße oder Abmessungen an und speichere Bilder oder ein ZIP.",
      "h1": "Bilder komprimieren",
      "intro": "Komprimiere ein Bild oder eine ganze Serie, vergleiche Qualität und Dateigröße und speichere die gewünschten Ergebnisse.",
      "headings": {
        "steps": "So funktioniert’s",
        "limitations": "Unterstützte Formate und Grenzen",
        "faq": "Häufige Fragen"
      },
      "steps": [
        "**Bilder hinzufügen** Wähle Bilder oder einen Ordner aus, um mehrere Dateien auf einmal zu bearbeiten.",
        "**Komprimierung einstellen** Wähle im Schnellmodus Format und Stärke oder optimiere im erweiterten Modus Qualität, Zielgröße und längste Seite.",
        "**Vergleichen und herunterladen** Prüfe die tatsächlichen Dateigrößen, vergleiche Originale mit Ergebnissen und lade Bilder einzeln oder als ZIP herunter."
      ],
      "limitations": [
        "Unterstützt JPEG, PNG, WebP und ausgewählte statische AVIF-Dateien. Ausgabe als PNG, JPEG und WebP. AVIF hängt von Gerät und Abmessungen ab. Animationen und manche Sonderformate werden nicht unterstützt.",
        "Für JPEG und WebP ist eine Zielgröße einstellbar. Ihre Einhaltung ist nicht garantiert. PNG hat keine verlustbehaftete Qualitätseinstellung. Manche Bilder werden beim erneuten Kodieren größer.",
        "Bilder werden direkt im Browser ohne Upload verarbeitet. Anzahl, Dateigröße und Auflösung hängen vom Gerät ab. Gängige private Metadaten der Quelle werden standardmäßig entfernt."
      ],
      "faq": [
        {
          "question": "Kann ich auf eine bestimmte Dateigröße komprimieren?",
          "answer": "Im erweiterten Modus kannst du für JPEG und WebP eine Zielgröße festlegen. Das Tool versucht sie zu erreichen und zeigt die tatsächliche Größe immer an."
        },
        {
          "question": "Kann ich PNG-Bilder komprimieren?",
          "answer": "Du kannst PNG erneut kodieren. Die Datei wird dadurch nicht unbedingt kleiner. Wenn verlustbehaftete Komprimierung ausreicht, wähle WebP oder JPEG. Für Transparenz ist JPEG ungeeignet."
        },
        {
          "question": "Warum ist das komprimierte Bild größer?",
          "answer": "Manche Bilder werden beim Kodieren größer. Versuche eine niedrigere Qualität, kleinere Abmessungen oder ein anderes Format. Das Tool zeigt die tatsächliche Größenänderung. Die Originaldatei bleibt erhalten."
        },
        {
          "question": "Werden meine Bilder auf einen Server hochgeladen?",
          "answer": "Nein. Lesen, Komprimieren, Vorschau und Download erfolgen vollständig im Browser. Nach dem Schließen der Seite speichert das Tool die Ergebnisse nicht dauerhaft."
        }
      ]
    },
    "fr": {
      "title": "Compresser des images en ligne par lot | Tool4Furry",
      "description": "Réduisez le poids de plusieurs images directement dans le navigateur. Ajustez les paramètres de compression, comparez les résultats et téléchargez-les.",
      "h1": "Compresseur d’images",
      "intro": "Compressez une image ou un lot, comparez la qualité et la taille des fichiers, puis téléchargez les résultats qui vous conviennent.",
      "headings": {
        "steps": "Mode d’emploi",
        "limitations": "Formats pris en charge et limites",
        "faq": "Questions fréquentes"
      },
      "steps": [
        "**Ajouter des images** Choisissez des images ou un dossier pour traiter plusieurs fichiers à la fois.",
        "**Ajustez la compression** Choisissez un format de sortie et une résistance à la compression en mode rapide, ou affiner la qualité, la taille de la cible et le côté le plus long en mode avancé.",
        "**Prévisualisation et téléchargement** Vérifiez les tailles réelles des fichiers, comparez les originaux avec les résultats compressés et téléchargez les images individuellement ou ensemble sous forme de ZIP."
      ],
      "limitations": [
        "Prend en charge les entrées JPEG, PNG, WebP et AVIF statiques sélectionnées. Les sorties PNG, JPEG et WebP sont disponibles, avec des sorties AVIF soumises à des limites de périphériques et de dimensions. Les images animées et certains formats spécialisés ne sont pas pris en charge.",
        "Les tailles de fichiers cibles sont disponibles pour JPEG et WebP mais ne peuvent pas être garanties. PNG n’a pas de paramètre de qualité de perte, et le re-encodage de certaines images peut augmenter leur taille.",
        "Les images sont entièrement traitées dans votre navigateur sans être envoyées à un serveur. Le nombre de fichiers, la taille et les limites de résolution dépendent de votre appareil. Les métadonnées de confidentialité de la source commune sont supprimées par défaut."
      ],
      "faq": [
        {
          "question": "Puis-je compresser une image à une taille de fichier spécifique ?",
          "answer": "Vous pouvez définir une taille cible pour JPEG ou WebP en mode avancé. L’outil tente de se rapprocher de cette taille, mais le résultat n’est pas garanti. La taille de sortie réelle est toujours affichée."
        },
        {
          "question": "Les images PNG peuvent-elles être compressées ?",
          "answer": "Les images PNG peuvent être recodées, bien que le résultat ne soit pas plus petit. Si la compression à perte est acceptable, vous pouvez choisir WebP ou JPEG. Évitez JPEG lorsque vous avez besoin de préserver la transparence."
        },
        {
          "question": "Et si l’image comprimée est plus grande ?",
          "answer": "Certaines images deviennent plus grandes après le re-encodage. Essayez un réglage de qualité inférieure, des dimensions plus petites ou un autre format. L’outil rapporte le changement de taille réel et laisse votre fichier original intact."
        },
        {
          "question": "Mes images sont-elles envoyées à un serveur ?",
          "answer": "Les images sont lues, compressées, prévisualisées et téléchargées directement dans votre navigateur sans les envoyer à un serveur. Les résultats ne sont pas stockés définitivement après la fermeture de la page."
        }
      ]
    }
  },
  "image-converter": {
    "zh-Hant": {
      "title": "線上圖片格式轉換器 - PNG、JPEG、WebP 和 AVIF 互轉 | Tool4Furry",
      "h1": "圖片格式轉換器",
      "description": "在瀏覽器本機批次轉換 PNG、JPG、WebP 和 AVIF 圖片，無需上傳。支援常見格式互轉、編碼品質調整、圖片預覽和 ZIP 打包下載，預設清理常見隱私中繼資料。",
      "intro": "輕鬆轉換 PNG、JPEG、WebP 和 AVIF 圖片，全部在瀏覽器本機完成。",
      "steps": [
        "**新增圖片**：選擇或拖入 PNG、JPEG、WebP、AVIF 圖片，也可以直接新增資料夾。支援批次處理，後續新增的圖片會繼續加入列表。",
        "**選擇輸出格式**：快速模式使用推薦設定自動轉換；進階模式可以調整編碼品質、JPEG 背景色和 AVIF 彩色邊緣保真等選項。",
        "**檢視轉換結果**：預覽原圖與轉換後的圖片，比較檔案大小和解析度。每張圖片都有獨立的處理狀態，失敗的任務可以單獨重試。",
        "**下載圖片**：可以逐張下載，也可以在批次處理完成後，將成功轉換的圖片打包為 ZIP 下載。"
      ],
      "limitations": [
        "支援 **PNG、JPEG、WebP、AVIF** 四種靜態圖片格式的雙向轉換。暫不支援 GIF、APNG 等動畫，以及 HEIC、TIFF、SVG 等其他格式。檔案數量、大小和解析度限制請檢視工具內的“支援格式與限制”。",
        "**AVIF 有獨立的處理限制**：輸入僅支援經過驗證的靜態 8-bit SDR 圖片；輸出目前僅對受支援的桌面裝置開放，最多 4,194,304 像素、單邊 4096px。轉換不會自動縮小圖片。",
        "JPEG 不支援透明背景，轉換時會填充指定顏色，預設為白色。不同格式和品質設定可能影響畫面細節、色彩與檔案大小，轉換後的圖片不一定更小。",
        "預設移除常見的 EXIF、GPS 等來源隱私資訊。進階模式可選擇保留受支援的作者與著作權欄位，目前僅限 JPEG 來源轉換為 JPEG、PNG 或 WebP。必要的方向與色彩資訊可能保留；不保證完整中繼資料、專業色彩或來源憑證的保全。"
      ],
      "faq": [
        {
          "question": "圖片會上傳到伺服器嗎？",
          "answer": "不會。圖片的讀取、轉換和預覽都在你的瀏覽器中完成。部分格式可能需要載入額外的編碼元件，但圖片檔案本身不會上傳。"
        },
        {
          "question": "轉換後的圖片一定會更小嗎？",
          "answer": "不一定。壓縮效果取決於原圖內容、輸出格式和品質設定。AVIF、WebP 通常能提供較好的壓縮效率，但較高的品質要求也可能增加檔案大小。"
        },
        {
          "question": "為什麼 AVIF 轉換需要更長時間？",
          "answer": "AVIF 編碼通常需要更多計算資源，尤其是高解析度圖片。首次使用時，瀏覽器可能還需要載入編碼元件；後續存取通常可以利用快取，避免重複下載相同版本的資源。"
        },
        {
          "question": "PNG 轉為 JPEG 後，透明背景會怎樣？",
          "answer": "JPEG 不支援透明通道。透明區域會與背景顏色合成，預設使用白色。你可以在進階模式中選擇其他背景色。"
        },
        {
          "question": "轉換時會刪除 EXIF 和 GPS 資訊嗎？",
          "answer": "預設會清理常見的拍攝位置、裝置資訊和其他來源隱私中繼資料。進階模式可選擇保留部分 JPEG 圖片中的作者與著作權資訊，但不會因此保留 GPS、拍攝時間或完整 EXIF。請注意，中繼資料清理不等於刪除畫面中的浮水印或隱藏資訊。"
        },
        {
          "question": "為什麼有些圖片或輸出格式不可用？",
          "answer": "為了避免產生損壞、方向錯誤或內容不完整的圖片，工具會檢查檔案結構、瀏覽器能力和處理資源。動畫、部分特殊圖片變體，以及超過 AVIF 輸出限制的圖片可能無法轉換。遇到這種情況，可以嘗試其他受支援的輸出格式。"
        }
      ]
    },
    "ja": {
      "title": "オンライン画像形式変換 - PNG・JPEG・WebP・AVIF | Tool4Furry",
      "h1": "画像形式変換",
      "description": "PNG、JPEG、WebP、AVIF をアップロードせずに一括変換します。品質を調整してプレビューし、個別ファイルや ZIP を保存できます。一般的なプライベートメタデータは既定で削除されます。",
      "intro": "PNG、JPEG、WebP、AVIF の画像をブラウザー内で変換できます。",
      "steps": [
        "**画像の追加** PNG、JPEG、WebP、またはAVIF画像で選択またはドラッグするか、フォルダを追加します。 バッチ処理がサポートされています。 追加された画像はリストに追加されます。",
        "**出力形式を選択します。** クイックモードは、推奨設定を使用して自動的に変換されます。アドバンストモードでは、エンコーディングの品質、JPEGの背景色やオプションAVIFなどのカラーエッジ保存を調整できます。",
        "**結果を確認する** 元の画像と変換された画像をプレビューし、ファイルサイズと解像度を比較します。各画像は独自の処理状況を持ち、タスクを個別に取得することができます。",
        "**画像のダウンロード** 一括処理が完了したら、画像を個別にダウンロードし、成功した変換された画像を一緒にZIPとしてダウンロードしてください。"
      ],
      "limitations": [
        "静止画の **PNG、JPEG、WebP、AVIF** を相互に変換できます。GIF、APNG などのアニメーション形式や、HEIC、TIFF、SVG などには現在対応していません。ファイル数、サイズ、解像度の上限はツール内の「対応形式と制限」をご確認ください。",
        "**AVIF には個別の制限があります** 入力は検証済みの静止 8 ビット SDR 画像のみです。AVIF に変換できるのは対応するデスクトップ端末のみで、最大 4,194,304 ピクセル、各辺 4,096 px です。変換のために画像を自動で縮小することはありません。",
        "JPEG には透明の背景を保存できません。透明部分は選択した背景色で塗りつぶされます。既定の色は白です。形式と品質設定によって細部、色、ファイルサイズが変わり、変換後の画像が小さくなるとは限りません。",
        "EXIF や GPS など、元画像に含まれる一般的なプライバシー情報は既定で削除されます。詳細モードでは、JPEG から JPEG、PNG、WebP に変換する場合に対応する作者・著作権情報を保持できます。向きや色の保持に必要な情報が残る場合があります。完全なメタデータ、厳密な色の再現、来歴を示す情報の保持は保証されません。"
      ],
      "faq": [
        {
          "question": "画像はサーバーにアップロードされますか？",
          "answer": "画像の読み込み、変換、プレビューはブラウザー内で行います。形式によってはエンコード用の追加コンポーネントをダウンロードしますが、画像そのものはアップロードしません。"
        },
        {
          "question": "変換すると必ずファイルサイズが小さくなりますか？",
          "answer": "サイズは画像の内容、出力形式、品質設定によって変わります。AVIF や WebP は効率よく圧縮できる場合がありますが、品質設定を高くするとファイルが大きくなることもあります。"
        },
        {
          "question": "AVIF への変換に時間がかかるのはなぜですか？",
          "answer": "AVIF はほかの形式より処理負荷が高いことがあり、特に高解像度の画像では時間がかかります。初回はエンコード用のコンポーネントを読み込む場合があります。同じバージョンは、以降ブラウザーのキャッシュから使えることがあります。"
        },
        {
          "question": "PNG を JPEG に変換すると透明部分はどうなりますか？",
          "answer": "JPEG はアルファチャンネルに対応していません。透明部分には背景色を合成し、既定では白を使用します。詳細モードでほかの色を選べます。"
        },
        {
          "question": "変換すると EXIF や GPS 情報が削除されますか？",
          "answer": "位置情報や機器情報など、一般的なプライバシーメタデータは既定で削除されます。詳細モードは一部の JPEG から作者情報や著作権情報を保持できますが、GPS、撮影日時、EXIF 全体は保持しません。メタデータを削除しても、画像内の透かしや隠し情報は削除されません。"
        },
        {
          "question": "変換できない画像や出力形式があるのはなぜですか？",
          "answer": "破損した画像や、向きが正しくない画像、不完全な画像を作らないよう、ファイル構造、ブラウザーの機能、処理に必要なリソースを確認します。アニメーション、一部の特殊な画像、AVIF 出力の上限を超える画像は変換できない場合があります。別の対応出力形式をお試しください。"
        }
      ]
    },
    "ko": {
      "title": "온라인 이미지 형식 변환 · PNG, JPEG, WebP, AVIF | Tool4Furry",
      "h1": "이미지 형식 변환",
      "description": "PNG, JPEG, WebP 및 AVIF를 업로드 없이 일괄 변환합니다. 품질을 조정하고 결과를 미리 본 뒤 ZIP으로 저장하세요. 일반적인 개인정보 메타데이터는 기본적으로 제거합니다.",
      "intro": "PNG, JPEG, WebP, AVIF 이미지를 브라우저에서 바로 변환하세요.",
      "steps": [
        "**이미지 추가:** PNG, JPEG, WebP, AVIF 파일 또는 폴더를 선택하거나 끌어 놓으세요. 일괄 처리 중에 추가한 파일도 목록에 포함됩니다.",
        "**출력 형식 선택:** 빠른 모드는 권장 설정으로 변환합니다. 고급 모드에서는 품질, JPEG 배경색 및 AVIF 색상 경계 보존 등을 조정할 수 있습니다.",
        "**결과 확인:** 원본과 결과를 비교하고 용량과 해상도를 확인하세요. 파일마다 상태가 표시되며 실패한 작업은 개별적으로 다시 시도할 수 있습니다.",
        "**이미지 다운로드:** 이미지를 개별적으로 받거나 일괄 처리가 끝나면 성공한 결과를 ZIP으로 저장하세요."
      ],
      "limitations": [
        "정적 이미지는 **PNG, JPEG, WebP, AVIF** 간에 변환할 수 있습니다. GIF, APNG 및 기타 애니메이션 형식과 HEIC, TIFF, SVG 등은 현재 지원하지 않습니다. 파일 수, 크기와 해상도 제한은 도구의 ‘지원 형식 및 제한’을 확인하세요.",
        "**AVIF에는 별도 처리 한도가 있습니다.** 검증된 정적 8비트 SDR 이미지만 입력할 수 있습니다. 출력은 현재 지원되는 데스크톱 기기에서만 가능하며 최대 4,194,304픽셀, 한 변 4,096px를 넘을 수 없습니다. 변환 중에 이미지 크기를 자동으로 바꾸지 않습니다.",
        "JPEG는 투명 배경을 지원하지 않습니다. 투명 영역을 선택한 색상으로 채우며 기본값은 흰색입니다. 형식과 품질에 따라 세부 정보, 색상, 파일 크기가 바뀔 수 있으며 변환 후 더 작아진다고 보장하지 않습니다.",
        "EXIF 및 GPS 데이터 등 원본의 일반적인 개인정보 메타데이터를 기본으로 제거합니다. 고급 모드는 현재 JPEG 원본을 JPEG, PNG, WebP로 바꿀 때 지원되는 작성자 및 저작권 필드를 보존할 수 있습니다. 필요한 방향과 색상 정보는 남을 수 있습니다. 전체 메타데이터, 전문가 수준의 색 재현, 출처 자격 증명 보존은 보장하지 않습니다."
      ],
      "faq": [
        {
          "question": "이미지가 서버로 업로드되나요?",
          "answer": "아니요. 이미지는 모두 브라우저에서 읽고 변환해 미리 봅니다. 일부 형식에는 추가 인코딩 구성 요소 다운로드가 필요할 수 있지만 이미지 파일 자체는 업로드하지 않습니다."
        },
        {
          "question": "변환한 이미지는 항상 더 작아지나요?",
          "answer": "아니다. 압축은 이미지 내용, 산출 체재 및 질 조정에 달려 있습니다. AVIF와 WebP는 수시로 좋은 압축 효율성을 제안합니다, 그러나 고품질 필요조건은 또한 파일 크기를 증가할지도 모릅니다."
        },
        {
          "question": "AVIF 변환에 시간이 더 걸리는 이유는 무엇인가요?",
          "answer": "AVIF 인코딩은 일반적으로 더 많은 처리 전력, 특히 고해상도 이미지를 요구합니다. 첫 번째 사용은 또한 인코딩 구성 요소를 다운로드하기 위해 브라우저가 필요할 수 있습니다. 간접적 인 방문은 보통 동일한 버전을 다시 다운로드하는 것을 피하기 위해 캐시 된 리소스를 사용할 수 있습니다."
        },
        {
          "question": "PNG를 JPEG로 변환하면 투명한 배경은 어떻게 되나요?",
          "answer": "JPEG는 알파 채널을 지원하지 않습니다. 투명 영역은 기본적으로 흰색인 배경색과 합성됩니다. 고급 모드에서 배경색을 바꿀 수 있습니다."
        },
        {
          "question": "변환할 때 EXIF와 GPS 정보가 제거되나요?",
          "answer": "위치, 기기 정보 등 원본의 일반적인 개인정보 메타데이터를 기본으로 제거합니다. 고급 모드에서는 일부 JPEG의 작성자 및 저작권 정보를 보존할 수 있지만 GPS, 촬영 시각, 전체 EXIF 데이터는 보관하지 않습니다. 워터마크나 이미지 자체에 들어 있는 숨은 정보는 지우지 않습니다."
        },
        {
          "question": "일부 이미지나 출력 형식을 사용할 수 없는 이유는 무엇인가요?",
          "answer": "손상되거나 방향이 틀리거나 불완전한 결과를 피하기 위해 파일 구조, 브라우저 기능, 처리 리소스를 확인합니다. 애니메이션, 일부 특수 이미지 형식과 AVIF 출력 한도를 초과한 이미지는 변환하지 못할 수 있습니다. 이런 경우 지원되는 다른 출력 형식을 선택해 보세요."
        }
      ]
    },
    "es": {
      "title": "Conversor de imágenes en línea – PNG, JPEG, WebP y AVIF | Tool4Furry",
      "h1": "Conversor de imágenes",
      "description": "Convierte imágenes PNG, JPEG, WebP y AVIF desde tu navegador.",
      "intro": "Convierte imágenes PNG, JPEG, WebP y AVIF directamente en el navegador.",
      "steps": [
        "**Añade imágenes**: Selecciona o arrastra imágenes PNG, JPEG, WebP o AVIF, o añade una carpeta. Puedes convertir varias imágenes juntas. Las que añadas después se incorporan a la lista.",
        "**Elige el formato de salida**: El modo rápido convierte las imágenes con los ajustes recomendados. El avanzado permite ajustar la calidad, el fondo JPEG y opciones como la conservación de bordes de color en AVIF.",
        "**Revisa los resultados**: Compara los originales con las imágenes convertidas, su tamaño y su resolución. Cada imagen muestra su estado. Puedes volver a intentar la conversión de cada archivo que falle.",
        "**Descarga las imágenes**: Descarga cada resultado o reúne las imágenes convertidas correctamente en un ZIP cuando termine el lote."
      ],
      "limitations": [
        "Convierte imágenes estáticas a y desde **PNG, JPEG, WebP y AVIF**. No se admiten GIF, APNG, otros formatos animados, HEIC, TIFF, SVG ni otros formatos. Consulta «Formatos admitidos y límites» en la herramienta para ver el número máximo de archivos, el tamaño y la resolución.",
        "**AVIF tiene límites propios**: solo se admiten como entrada imágenes SDR estáticas de 8 bits verificadas. Solo se puede exportar desde equipos de escritorio compatibles, hasta 4.194.304 píxeles y 4096 px por lado. Las imágenes no se redimensionan automáticamente al convertirlas.",
        "JPEG no admite fondos transparentes. Las zonas transparentes se rellenan con el color elegido, blanco de forma predeterminada. El formato y la calidad pueden afectar al detalle, al color y al tamaño. La imagen convertida puede ocupar más que el original.",
        "Los datos personales habituales de origen, como EXIF y GPS, se eliminan de forma predeterminada. En el modo avanzado pueden conservarse campos compatibles de autoría y derechos al convertir de JPEG a JPEG, PNG o WebP. Puede conservarse la información necesaria de orientación y color. No se garantiza conservar todos los metadatos, las credenciales de procedencia ni la fidelidad de color profesional."
      ],
      "faq": [
        {
          "question": "¿Mis imágenes se suben a un servidor?",
          "answer": "No. El navegador lee, convierte y previsualiza las imágenes. Algunos formatos necesitan descargar componentes de codificación adicionales, pero los archivos de imagen no se suben."
        },
        {
          "question": "¿Las imágenes convertidas ocupan siempre menos?",
          "answer": "No. Depende del contenido, el formato y la calidad de salida. AVIF y WebP suelen comprimir bien, pero un ajuste de mayor calidad puede aumentar el tamaño."
        },
        {
          "question": "¿Por qué tarda más la conversión a AVIF?",
          "answer": "Codificar AVIF suele exigir más recursos, en especial en imágenes de alta resolución. La primera vez el navegador también puede tener que descargar componentes de codificación. Las visitas posteriores suelen reutilizar esos componentes de la caché."
        },
        {
          "question": "¿Qué ocurre con el fondo transparente al convertir de PNG a JPEG?",
          "answer": "JPEG no admite un canal alfa. Las zonas transparentes se componen sobre un fondo blanco de forma predeterminada. Puedes elegir otro color en el modo avanzado."
        },
        {
          "question": "¿Se eliminan los datos EXIF y GPS al convertir?",
          "answer": "Los metadatos de ubicación, dispositivo y privacidad habituales se eliminan de forma predeterminada. En algunas imágenes JPEG, el modo avanzado puede conservar la autoría y los derechos, pero no el GPS, la hora de captura ni todos los datos EXIF. La limpieza de metadatos no elimina marcas de agua ni información oculta en la imagen."
        },
        {
          "question": "¿Por qué no están disponibles algunas imágenes o formatos de salida?",
          "answer": "La herramienta comprueba la estructura, las capacidades del navegador y los recursos para evitar salidas dañadas, mal orientadas o incompletas. Puede que no consiga convertir animaciones, variantes especiales o imágenes que superen los límites de salida de AVIF. En ese caso, elige otro formato compatible."
        }
      ]
    },
    "pt-BR": {
      "title": "Converter imagens PNG, JPG, WebP e AVIF online | Tool4Furry",
      "h1": "Conversor de imagens",
      "description": "Converta PNG, JPG, WebP e AVIF em lote no navegador, sem enviar arquivos. Ajuste a qualidade, confira prévias e baixe ZIP. Metadados privados comuns são removidos por padrão.",
      "intro": "Converta PNG, JPEG, WebP e AVIF no próprio navegador.",
      "steps": [
        "**Adicionar imagens** Selecione ou arrastre imagens PNG, JPEG, WebP ou AVIF, ou adicione uma pasta. O processamento em lote é suportado, e quaisquer imagens adicionadas posteriormente são anexadas à lista.",
        "**Escolha um formato de saída** O modo rápido converte automaticamente usando as configurações recomendadas. O modo avançado permite ajustar a qualidade de codificação, a cor de fundo JPEG e opções como preservação de borda de cor AVIF.",
        "**Revisão dos resultados** Visualize as imagens originais e convertidas e compare o tamanho e a resolução do arquivo. Cada imagem tem o seu próprio estado de processamento e as tarefas falhadas podem ser retomadas individualmente.",
        "**Baixar imagens** Baixar imagens individualmente ou, uma vez que o processamento de lote seja concluído, baixar as imagens convertidas com sucesso juntas como um ZIP."
      ],
      "limitations": [
        "Converte imagens estáticas de e para **PNG, JPEG, WebP e AVIF**. O suporte atual exclui GIF, APNG e outros formatos animados, além de HEIC, TIFF, SVG e outros formatos. Consulte “Formatos e limitações” na ferramenta para conferir os limites de quantidade, tamanho e resolução.",
        "**O AVIF tem limites de transformação separados** A entrada suporta apenas imagens SDR estáticas de 8 bits verificadas. A saída está atualmente disponível apenas em dispositivos de desktop suportados, até 4.194.304 pixels e 4096px em ambos os lados. As imagens não são redimensionadas automaticamente durante a conversão.",
        "JPEG não suporta fundos transparentes. Áreas transparentes são preenchidas com a cor selecionada, que é branca por padrão. Formatos e configurações de qualidade podem afetar detalhes, cor e tamanho de arquivo; imagens convertidas podem não ser menores.",
        "Informações de privacidade de fontes comuns, como dados EXIF e GPS, são removidas por padrão. O modo avançado pode preservar os campos de autor e direitos autorais suportados, atualmente apenas quando se convertem fontes JPEG para JPEG, PNG ou WebP. A orientação e a informação de cor necessárias podem permanecer; metadados completos, fidelidade profissional à cor e credenciais de origem não são garantidas para ser preservadas."
      ],
      "faq": [
        {
          "question": "As minhas imagens são carregadas num servidor?",
          "answer": "Não. As imagens são lidas, convertidas e visualizadas inteiramente no seu navegador. Alguns formatos podem exigir o download de componentes de codificação adicionais, mas os próprios arquivos de imagem não são carregados."
        },
        {
          "question": "As imagens convertidas serão sempre menores?",
          "answer": "Não. A compressão depende do conteúdo da imagem, do formato de saída e das configurações de qualidade. AVIF e WebP geralmente oferecem boa eficiência de compressão, mas os requisitos de qualidade mais elevados também podem aumentar o tamanho do arquivo."
        },
        {
          "question": "Por que a conversão de AVIF demora mais tempo?",
          "answer": "A codificação AVIF geralmente requer mais potência de processamento, especialmente para imagens de alta resolução. O primeiro uso também pode exigir que o navegador baixe componentes de codificação. Visitas subsequentes geralmente podem usar recursos em cache para evitar o download da mesma versão novamente."
        },
        {
          "question": "O que acontece com o fundo transparente ao converter PNG para JPEG?",
          "answer": "O JPEG não suporta um canal alfa. As áreas transparentes são compostas com a cor de fundo, que é branca por padrão. Você pode escolher uma cor de fundo diferente no modo Avançado."
        },
        {
          "question": "Os dados EXIF e GPS são removidos durante a conversão?",
          "answer": "Metadados comuns de localização, dispositivo e outras fontes de privacidade são removidos por padrão. O modo avançado pode preservar informações de autor e direitos autorais de algumas imagens JPEG, mas isso não retém GPS, tempo de captura ou dados EXIF completos. A limpeza de metadados não remove marcas de água ou informações ocultas dentro da própria imagem."
        },
        {
          "question": "Por que algumas imagens ou formatos de saída não estão disponíveis?",
          "answer": "Para evitar imagens corrompidas, incompletas ou com orientação incorreta, a ferramenta verifica a estrutura dos arquivos, os recursos do navegador e a capacidade de processamento. Algumas animações, variantes especiais de imagem e imagens acima do limite de saída AVIF podem não ser convertidas. Se isso acontecer, tente outro formato compatível."
        }
      ]
    },
    "de": {
      "title": "Bilder online konvertieren – PNG, JPG, WebP und AVIF | Tool4Furry",
      "h1": "Bildkonverter",
      "description": "Konvertiere PNG, JPG, WebP und AVIF im Browser. Passe die Qualität an, prüfe die Vorschau und lade die Dateien einzeln oder als ZIP herunter. Gängige private Metadaten werden standardmäßig entfernt.",
      "intro": "Wandle PNG-, JPEG-, WebP- und AVIF-Bilder direkt im Browser um.",
      "steps": [
        "**Bilder hinzufügen** Wähle PNG-, JPEG-, WebP- oder AVIF-Dateien aus, ziehe sie in den Arbeitsbereich oder füge einen Ordner hinzu. Du kannst mehrere Bilder verarbeiten und die Liste später erweitern.",
        "**Ausgabeformat wählen** Der Schnellmodus konvertiert automatisch mit empfohlenen Einstellungen. Im erweiterten Modus kannst du Kodierqualität, JPEG-Hintergrund und Optionen wie „Farbige Kanten erhalten“ für AVIF einstellen.",
        "**Ergebnisse prüfen** Vergleiche Original und Ergebnis anhand von Vorschau, Dateigröße und Auflösung. Jedes Bild hat einen eigenen Status. Fehlgeschlagene Aufgaben lassen sich einzeln wiederholen.",
        "**Bilder herunterladen** Speichere einzelne Dateien oder nach Abschluss alle erfolgreichen Ergebnisse als ZIP."
      ],
      "limitations": [
        "Konvertiert statische Bilder in und aus **PNG, JPEG, WebP und AVIF**. GIF, APNG und andere animierte Formate sowie HEIC, TIFF, SVG und weitere Formate werden derzeit nicht unterstützt. Dateianzahl, Dateigröße und Auflösung findest du unter „Unterstützte Formate und Limits“ im Tool.",
        "**Für AVIF gelten eigene Grenzen** Akzeptiert geprüfte statische 8-Bit-SDR-Bilder. Die Ausgabe ist derzeit auf unterstützten Desktop-Geräten möglich und auf 4.194.304 Pixel sowie 4.096 px pro Seite begrenzt. Bilder werden bei der Konvertierung nicht automatisch skaliert.",
        "JPEG unterstützt keine Transparenz. Durchsichtige Bereiche werden mit der gewählten Farbe gefüllt, standardmäßig Weiß. Format und Qualität können Bilddetails, Farben und Dateigröße verändern. Konvertierte Bilder werden nicht zwangsläufig kleiner.",
        "Gängige private Metadaten wie EXIF- und GPS-Angaben werden standardmäßig entfernt. Erweitert können unterstützte Urheber- und Urheberrechtsfelder von JPEG-Quellen für JPEG, PNG oder WebP erhalten werden. Notwendige Ausrichtungs- und Farbwerte können bleiben. Vollständige Metadaten, professionelle Farbtreue und Herkunftsnachweise sind nicht garantiert."
      ],
      "faq": [
        {
          "question": "Werden meine Bilder auf einen Server hochgeladen?",
          "answer": "Nein. Lesen, Konvertieren und Vorschau laufen im Browser. Für manche Formate lädt der Browser zusätzliche Kodierkomponenten. Deine Bilddateien werden dabei nicht hochgeladen."
        },
        {
          "question": "Sind konvertierte Bilder immer kleiner?",
          "answer": "Nein. Die Größe hängt von Bildinhalt, Ausgabeformat und Qualität ab. AVIF und WebP komprimieren häufig effizient. Eine höhere Qualität kann aber größere Dateien ergeben."
        },
        {
          "question": "Warum dauert AVIF länger?",
          "answer": "AVIF-Kodierung braucht üblicherweise mehr Rechenleistung, besonders bei hoher Auflösung. Bei der ersten Nutzung kann der Browser Komponenten nachladen. Bei weiteren Besuchen kommt dieselbe Version meist aus dem Browser-Cache."
        },
        {
          "question": "Was geschieht bei PNG zu JPEG mit dem transparenten Hintergrund?",
          "answer": "JPEG unterstützt keinen Alphakanal. Durchsichtige Bereiche werden mit der Hintergrundfarbe kombiniert, standardmäßig Weiß. Im erweiterten Modus kannst du eine andere Farbe wählen."
        },
        {
          "question": "Werden EXIF und GPS bei der Konvertierung entfernt?",
          "answer": "Gängige Standort-, Geräte- und andere private Metadaten werden standardmäßig entfernt. Erweitert lassen sich bei manchen JPEG-Bildern Angaben zu Urheber und Urheberrecht erhalten. GPS, Aufnahmezeit und vollständige EXIF-Daten bleiben dabei nicht erhalten. Wasserzeichen oder versteckte Bildinhalte werden nicht entfernt."
        },
        {
          "question": "Warum sind manche Bilder oder Ausgabeformate nicht verfügbar?",
          "answer": "Das Tool prüft Dateistruktur, Browser und Ressourcen, damit es keine beschädigten, falsch ausgerichteten oder unvollständigen Bilder erzeugt. Animationen, Sondervarianten und Bilder jenseits der AVIF-Limits können abgelehnt werden. Versuche dann ein anderes unterstütztes Ausgabeformat."
        }
      ]
    },
    "fr": {
      "title": "Convertir des images PNG, JPG, WebP et AVIF en ligne | Tool4Furry",
      "h1": "Convertisseur d’images",
      "description": "Convertissez des images PNG, JPG, WebP et AVIF compatibles directement dans le navigateur. Réglez la qualité, vérifiez l’aperçu et téléchargez les résultats par lot.",
      "intro": "Convertissez des images PNG, JPEG, WebP et AVIF directement dans votre navigateur.",
      "steps": [
        "**Ajouter des images** Sélectionnez ou faites glisser des images PNG, JPEG, WebP ou AVIF, ou ajoutez un dossier. Le traitement par lots est pris en charge et les images ajoutées ultérieurement sont ajoutées à la liste.",
        "**Choisissez un format de sortie** Le mode rapide se convertit automatiquement en utilisant les paramètres recommandés. Le mode avancé vous permet d’ajuster la qualité du codage, la couleur d’arrière-plan JPEG et des options telles que la conservation des bords de couleur AVIF.",
        "**Examiner les résultats** Prévisualisez les images originales et converties, et comparez la taille et la résolution du fichier. Chaque image a son propre statut de traitement, et les tâches ratées peuvent être réessayées individuellement.",
        "**Télécharger des images** Téléchargez les images individuellement ou, une fois le traitement par lots terminé, téléchargez les images converties avec succès ensemble sous forme de ZIP."
      ],
      "limitations": [
        "Convertir des images statiques vers et depuis **PNG, JPEG, WebP et AVIF**. GIF, APNG et autres formats d’animation, ainsi que HEIC, TIFF, SVG et autres formats, ne sont pas actuellement pris en charge. Voir –Formats et limites pris en charge– dans l’outil pour le nombre de fichiers, la taille et les limites de résolution.",
        "**AVIF dispose de limites de traitement distinctes** L’entrée ne prend en charge que des images statiques SDR à 8 bits vérifiées. La sortie est actuellement disponible uniquement sur les appareils de bureau pris en charge, jusqu’à 4 194 304 pixels et 4096 pixels des deux côtés. Les images ne sont pas automatiquement redimensionnées lors de la conversion.",
        "Le JPEG ne prend pas en charge les fonds transparents. Les zones transparentes sont remplies de la couleur sélectionnée, qui est blanche par défaut. Les paramètres de format et de qualité peuvent affecter les détails, la couleur et la taille du fichier ; les images converties ne peuvent pas être plus petites.",
        "Les informations de confidentialité des sources communes, telles que les données EXIF et GPS, sont supprimées par défaut. Le mode avancé peut préserver les champs d’auteur et de droits d’auteur pris en charge, actuellement uniquement lors de la conversion des sources JPEG en JPEG, PNG ou WebP. Les informations d’orientation et de couleur nécessaires peuvent rester ; la conservation des métadonnées complètes, de la fidélité des couleurs professionnelles et des informations d’origine ne sont pas garanties."
      ],
      "faq": [
        {
          "question": "Mes images sont-elles envoyées à un serveur ?",
          "answer": "Les images sont lues, converties et prévisualisées dans votre navigateur. Certains formats peuvent demander le téléchargement de composants d’encodage supplémentaires. Les images elles-mêmes ne sont pas envoyées à un serveur."
        },
        {
          "question": "Les images converties seront-elles toujours plus petites ?",
          "answer": "La compression dépend du contenu de l’image, du format de sortie et des paramètres de qualité. AVIF et WebP offrent souvent une bonne efficacité de compression, mais des exigences de qualité plus élevées peuvent également augmenter la taille du fichier."
        },
        {
          "question": "Pourquoi la conversion d’AVIF prend-elle plus de temps ?",
          "answer": "Le codage AVIF nécessite généralement plus de puissance de traitement, en particulier pour les images haute résolution. La première utilisation peut également exiger que le navigateur télécharge les composants de codage. Les visites ultérieures peuvent généralement utiliser des ressources cachées pour éviter de télécharger à nouveau la même version."
        },
        {
          "question": "Qu’arrive-t-il au fond transparent lors de la conversion de PNG en JPEG ?",
          "answer": "JPEG ne prend pas en charge un canal alpha. Les zones transparentes sont composées de la couleur de fond, qui est blanche par défaut. Vous pouvez choisir une couleur d’arrière-plan différente en mode avancé."
        },
        {
          "question": "Les données EXIF et GPS sont-elles supprimées lors de la conversion ?",
          "answer": "Les métadonnées communes sur l’emplacement, l’appareil et d’autres sources de confidentialité sont supprimées par défaut. Le mode avancé peut préserver les informations de l’auteur et des droits d’auteur de certaines images JPEG, mais cela ne conserve pas les données GPS, de capture de temps ou complètes EXIF. Le nettoyage des métadonnées ne supprime pas les filigranes ou les informations cachées dans l’image elle-même."
        },
        {
          "question": "Pourquoi certaines images ou formats de sortie ne sont-ils pas disponibles ?",
          "answer": "Pour éviter la production d’images corrompues, incorrectement orientées ou incomplètes, l’outil vérifie la structure des fichiers, les capacités du navigateur et les ressources de traitement. Les animations, certaines variantes d’images spéciales et les images dépassant les limites de sortie AVIF peuvent ne pas être convertibles. Si cela se produit, essayez un autre format de sortie pris en charge."
        }
      ]
    }
  },
  "image-resize-crop": {
    "zh-Hant": {
      "title": "線上圖片裁切與尺寸調整 - 縮放單張或批次處理 | Tool4Furry",
      "h1": "圖片裁切與縮放",
      "description": "線上裁切圖片、調整寬高，或按寬度、高度、最長邊及百分比批次縮放。支援 PNG、JPEG、WebP 和部分靜態 AVIF 輸入，圖片在瀏覽器本機處理，無需上傳。",
      "intro": "自由裁切、調整尺寸或批次處理圖片，全部在瀏覽器本機完成。",
      "steps": [
        "**新增圖片：** 選擇或拖入圖片，可進行單張編輯，也可以一次處理多張圖片。",
        "**單張編輯：** 拖曳裁切區域調整構圖，選擇常用裁切比例，並設定需要的輸出尺寸和格式。",
        "**批次縮放：** 按寬度、高度、最長邊或百分比統一調整多張圖片的尺寸，按一下開始處理。",
        "**預覽與下載：** 檢視原圖與處理效果，單張圖片可以直接下載；批次結果支援逐張下載或打包為 ZIP。"
      ],
      "limitations": [
        "支援 PNG、JPEG、WebP 和部分靜態 AVIF 圖片匯入，可匯出 PNG、JPEG 或 WebP。暫不支援動畫圖片，以及部分 HDR、高位深等特殊圖片。",
        "批次縮放會保留每張圖片的完整畫面和原有比例，不會自動裁切。需要調整構圖時，請使用單張編輯。",
        "檔案數量、大小及解析度存在處理限制，具體可在工具內檢視。放大圖片不會增加原有的畫面細節。",
        "預設清理常見的來源隱私中繼資料，例如拍攝位置和裝置資訊，但不保證清除所有隱藏資訊或保留全部原始色彩資訊。"
      ],
      "faq": [
        {
          "question": "圖片會上傳到伺服器嗎？",
          "answer": "不會。圖片的讀取、處理和匯出都在目前瀏覽器中完成，無需上傳。關閉頁面後，編輯內容不會被持久儲存。"
        },
        {
          "question": "可以先裁切圖片，再調整尺寸嗎？",
          "answer": "可以。在單張編輯中選擇裁切區域，再設定需要的寬度和高度，工具會根據目前構圖產生圖片，無需分兩次處理。"
        },
        {
          "question": "批次縮放會裁掉圖片內容嗎？",
          "answer": "不會。批次模式會保留每張圖片的完整畫面，並按原有比例調整尺寸。如果需要裁切某張圖片，可以切換到單張編輯。"
        },
        {
          "question": "“不放大原圖”是什麼意思？",
          "answer": "當目標尺寸大於原圖時，工具會保留原有像素尺寸，避免無意義的放大。例如，將最長邊設為 1200px，原本只有 800×600 的圖片就不會被放大。"
        },
        {
          "question": "匯出時使用的是縮小後的預覽圖嗎？",
          "answer": "不是。工作區可能使用較小的圖片來保持操作流暢，但最終匯出會根據原始圖片和目前設定產生，不會直接將螢幕上的預覽擷取畫面作為結果。"
        },
        {
          "question": "圖片的透明背景會保留嗎？",
          "answer": "PNG 和 WebP 支援透明背景，實際保留情況取決於來源圖片與輸出格式。JPEG 不支援透明背景，轉換為 JPEG 時會使用背景顏色填充透明區域，預設是白色。"
        }
      ],
      "headings": {
        "steps": "使用步驟",
        "limitations": "支援格式與限制",
        "faq": "常見問題"
      }
    },
    "ja": {
      "title": "オンライン画像リサイズ・切り抜き - 複数画像を一括変換 | Tool4Furry",
      "h1": "画像のリサイズと切り抜き",
      "description": "画像を切り抜いたり、幅・高さ・長辺・割合を指定して一括リサイズしたりできます。PNG、JPEG、WebP、対応する静止 AVIF をブラウザーで処理します。",
      "intro": "画像の切り抜き、リサイズ、一括処理をブラウザー内で行えます。",
      "headings": {
        "steps": "使い方",
        "limitations": "対応形式と制限",
        "faq": "よくある質問"
      },
      "steps": [
        "**画像の追加** デバイスから画像を選択するか、ツールにドラッグします。画像を個別に編集するか、複数のファイルをバッチモードで処理します。",
        "**トリミングとサイズ変更** 作物領域をドラッグして組成を調整し、アスペクト比を選択し、好みの出力寸法と形式を設定します。",
        "**バッチリサイズ** 幅、高さ、最長の側面またはパーセンテージで複数の画像をサイズ変更し、処理を開始します。",
        "**プレビューとダウンロード** 元の画像と結果を比較します。 画像を個別にダウンロードするか、成功した処理ファイルをZIPとして保存してください。"
      ],
      "limitations": [
        "PNG、JPEG、WebP、および対応する静止 AVIF を読み込めます。出力は PNG、JPEG、WebP です。アニメーション画像や、一部の HDR・高ビット深度形式には対応していません。",
        "一括リサイズは画像全体と縦横比を維持します。構図を調整するには、画像ごとの編集で切り抜く範囲を指定してください。",
        "ファイル数、サイズ、解像度に上限があります。詳しくはツール内の説明をご確認ください。拡大しても元画像にない細部は復元されません。",
        "位置情報やカメラ情報などの一般的なメタデータは既定で削除されます。隠れた情報の完全な除去や、元画像の色データの厳密な保持は保証されません。"
      ],
      "faq": [
        {
          "question": "画像はサーバーにアップロードされますか？",
          "answer": "読み込み、編集、書き出しはブラウザーで行います。画像はアップロードされず、編集内容は永続的に保存されません。ページを閉じると作業内容が失われます。"
        },
        {
          "question": "画像の切り抜きとリサイズを一度にできますか？",
          "answer": "1 枚ずつ編集するモードで、残したい範囲と出力の幅・高さを指定します。切り抜きとリサイズをまとめて適用し、書き出せます。"
        },
        {
          "question": "一括リサイズで画像が切り抜かれますか？",
          "answer": "一括リサイズは、画像全体と元の縦横比を維持します。画像ごとに構図を調整したい場合は、1 枚ずつ編集してください。"
        },
        {
          "question": "「元画像を拡大しない」とはどういう設定ですか？",
          "answer": "指定した寸法が元画像より大きい場合は、拡大せず元のピクセル数を維持します。例えば、長辺を 1,200 px に設定しても、800×600 px の画像は同じ寸法になります。"
        },
        {
          "question": "書き出しには縮小したプレビュー画像を使いますか？",
          "answer": "プレビューを縮小して操作を軽くする場合がありますが、最終ファイルは元の画像に現在の切り抜き・リサイズ設定を適用して作ります。"
        },
        {
          "question": "画像の透明な背景は保存できますか？",
          "answer": "元画像と選んだ出力形式が対応していれば、PNG と WebP は透明度を保てます。JPEG の透明部分には、既定で白の背景色が適用されます。"
        }
      ]
    },
    "ko": {
      "title": "온라인 이미지 크기 조절·자르기 · 일괄 편집 | Tool4Furry",
      "h1": "이미지 크기 조절 및 자르기",
      "description": "PNG, JPEG, WebP와 지원되는 정적 AVIF를 브라우저에서 자르거나 크기를 조절합니다. 너비, 높이, 긴 변 또는 배율을 기준으로 일괄 처리할 수 있습니다.",
      "intro": "브라우저에서 이미지를 자르고 크기를 바꾸거나 여러 이미지를 한꺼번에 처리하세요.",
      "headings": {
        "steps": "사용 방법",
        "limitations": "지원된 체재 & 제한",
        "faq": "자주 묻는 질문"
      },
      "steps": [
        "**이미지 추가:** 기기에서 사진을 선택하거나 끌어 놓으세요. 한 장씩 편집하거나 여러 장을 일괄 처리할 수 있습니다.",
        "**자르기 및 크기 조절:** 자르기 영역을 드래그해 구도를 정하고 비율, 해상도와 파일 형식을 선택하세요.",
        "**일괄 크기 조절:** 너비, 높이, 긴 변 또는 백분율로 여러 이미지의 크기를 지정하고 처리를 시작하세요.",
        "**미리보기 및 다운로드:** 원본과 결과를 비교하세요. 개별 이미지나 처리에 성공한 파일을 묶은 ZIP을 다운로드할 수 있습니다."
      ],
      "limitations": [
        "PNG, JPEG, WebP 및 지원되는 정적 AVIF를 불러오고 PNG, JPEG, WebP로 내보낼 수 있습니다. 움직이는 이미지와 일부 HDR 및 높은 비트 깊이 형식은 지원하지 않습니다.",
        "일괄 크기 조절은 이미지를 자르지 않고 전체 영역과 종횡비를 유지합니다. 구도를 조정하려면 단일 이미지 편집을 사용하세요.",
        "파일 수와 크기, 해상도에 제한이 있습니다. 자세한 기준은 도구에서 확인하세요. 이미지를 확대해도 없는 세부 정보가 생기지는 않습니다.",
        "위치 및 카메라 정보와 같은 원본의 일반적인 메타데이터는 기본으로 제거합니다. 모든 숨은 정보를 제거하거나 원래 색상 데이터를 정확히 보존할 수 있다고 보장하지 않습니다."
      ],
      "faq": [
        {
          "question": "이미지가 서버로 업로드되나요?",
          "answer": "아니요. 이미지를 업로드하지 않고 브라우저에서 읽고 처리해 내보냅니다. 편집은 영구 저장되지 않으므로 페이지를 닫으면 사라집니다."
        },
        {
          "question": "이미지 자르기와 크기 조절을 한 번에 할 수 있나요?",
          "answer": "예. 단일 이미지 모드에서 남길 영역과 원하는 너비·높이를 지정하세요. 한 번의 내보내기로 자르기와 크기 조절을 함께 적용합니다."
        },
        {
          "question": "일괄 크기 조절을 하면 이미지가 잘리나요?",
          "answer": "No. Batch 모드는 전체 이미지와 원래의 측면 비율을 보존합니다. 특정 이미지의 구성을 조정하려면 단일 이미지 편집으로 전환하십시오."
        },
        {
          "question": "‘이미지를 확대하지 않기’는 어떤 설정인가요?",
          "answer": "대상 크기가 원본 이미지보다 더 큰 경우 도구는 원래 픽셀 크기를 enlarging 대신 유지합니다. 예를 들어, 800 × 600 이미지는 800 × 600에서 최대 측면이 1200px로 설정됩니다."
        },
        {
          "question": "내보낼 때 작은 미리보기 이미지가 사용되나요?",
          "answer": "아니요. 편집에 빠르게 반응하도록 작업 공간이 작은 미리보기를 표시할 수 있지만 최종 이미지는 원본 파일에 현재의 자르기 및 크기 조절 설정을 적용해 만듭니다."
        },
        {
          "question": "투명한 배경을 유지할 수 있나요?",
          "answer": "PNG와 WebP는 원본과 출력 형식에 따라 투명도를 지원합니다. JPEG는 투명도를 지원하지 않아 선택한 배경색으로 투명 영역을 채웁니다. 기본 배경색은 흰색입니다."
        }
      ]
    },
    "es": {
      "title": "Recortar y redimensionar imágenes en línea – Edición individual y por lotes | Tool4Furry",
      "h1": "Recortar y redimensionar imágenes",
      "description": "Recorta, cambia el tamaño de una imagen o redimensiona varias a la vez.",
      "intro": "Recorta, redimensiona o procesa varias imágenes a la vez directamente en tu navegador.",
      "headings": {
        "steps": "Cómo se usa",
        "limitations": "Compatibilidad y límites",
        "faq": "Preguntas frecuentes"
      },
      "steps": [
        "**Agregar imágenes** Elija imágenes de su dispositivo o arrástrelas en la herramienta. Edite imágenes individualmente o procese múltiples archivos en modo de lote.",
        "**Cultivos y tamaño** Arrastre el área de cultivo para ajustar la composición, elija una relación de aspecto, y establezca sus dimensiones de salida y formato preferidos.",
        "**Redimensionado de lotes** Redimensione múltiples imágenes por ancho, altura, lado más largo o porcentaje, luego comience el procesamiento.",
        "**Vista previa y descarga** Compare las imágenes originales con sus resultados. Descargar imágenes individualmente o guardar archivos procesados con éxito juntos como un ZIP."
      ],
      "limitations": [
        "Importa PNG, JPEG, WebP y AVIF estáticos compatibles. Exporta a PNG, JPEG o WebP. No se admiten imágenes animadas ni algunos formatos HDR o de alta profundidad de bits.",
        "Al redimensionar por lotes se conserva el encuadre completo y la relación de aspecto de cada imagen. Si quieres cambiar el encuadre, edita cada imagen por separado.",
        "Hay límites de número de archivos, tamaño y resolución. Consulta los detalles en la herramienta. Ampliar una imagen no recupera los detalles que faltan.",
        "Los metadatos habituales del original, como la ubicación y los datos de la cámara, se eliminan de forma predeterminada. No se garantiza la eliminación completa de información oculta ni la conservación exacta de los datos de color originales."
      ],
      "faq": [
        {
          "question": "¿Mis imágenes están subidas a un servidor?",
          "answer": "No. Las imágenes se leen, procesan y exportan directamente en su navegador sin subirlas. Sus ediciones no se guardan permanentemente y se pierden cuando cierra la página."
        },
        {
          "question": "¿Puedo recortar y redimensionar una imagen en una sola vez?",
          "answer": "Sí. En modo de una sola imagen, seleccione el área que desea mantener y establecer su ancho y altura deseadas. La herramienta combina el recorte y el redimensionamiento en una sola exportación."
        },
        {
          "question": "¿Me recortarán mis imágenes?",
          "answer": "No. El modo Batch preserva toda la imagen y su relación de aspecto original. Para ajustar la composición de una imagen en particular, cambie a la edición de una imagen única."
        },
        {
          "question": "¿Qué significa \"no imágenes a escala\"?",
          "answer": "Si sus dimensiones de destino son mayores que la imagen original, la herramienta mantiene sus dimensiones pixel originales en lugar de ampliarla. Por ejemplo, una imagen 800 × 600 permanece en 800 × 600 cuando el lado máximo se establece a 1200 píxeles."
        },
        {
          "question": "¿La exportación utiliza la imagen de vista previa más pequeña?",
          "answer": "No. El espacio de trabajo puede usar una vista previa más pequeña para mantener la edición sensible, pero la imagen final se genera desde el archivo original utilizando su cultivo actual y ajustes de tamaño."
        },
        {
          "question": "¿Mi imagen mantendrá su fondo transparente?",
          "answer": "PNG y WebP apoyan la transparencia, dependiendo de la imagen fuente y el formato de salida seleccionado. JPEG no admite la transparencia, por lo que las áreas transparentes están llenas de un color de fondo, que es blanco por defecto."
        }
      ]
    },
    "pt-BR": {
      "title": "Redimensionar e recortar imagens online em lote | Tool4Furry",
      "h1": "Redimensionar e recortar imagens",
      "description": "Recorte ou redimensione imagens por largura, altura, lado maior ou porcentagem. Aceita PNG, JPEG, WebP e AVIF estático compatível no navegador.",
      "intro": "Recorte, redimensione ou processe várias imagens diretamente no navegador.",
      "headings": {
        "steps": "Como usar",
        "limitations": "Formatos e limitações",
        "faq": "Perguntas frequentes"
      },
      "steps": [
        "**Adicionar imagens** Escolha imagens do seu dispositivo ou arrastre-as para a ferramenta. Edite imagens individualmente ou processar vários arquivos em modo batch.",
        "**Crop e redimensionamento** Arraste a área da colheita para ajustar a composição, escolha uma proporção de aspecto e defina as dimensões e o formato de saída preferidos.",
        "**Dimensão de lote** Redimensionar múltiplas imagens por largura, altura, lado mais longo ou porcentagem, em seguida, começar o processamento.",
        "**Confira e baixe.** Compare as imagens originais com o resultado. Baixe cada imagem ou reúna as imagens processadas com sucesso em um ZIP."
      ],
      "limitations": [
        "Importar PNG, JPEG, WebP e suportadas imagens AVIF estáticas. Exportar para PNG, JPEG ou WebP. Imagens animadas e alguns formatos HDR ou de alta profundidade de bits não são suportados.",
        "O redimensionamento em lote preserva todo o enquadramento e as proporções de cada imagem, sem cortes. Para ajustar a composição, use a edição individual.",
        "Há limites de quantidade de arquivos, tamanho e resolução. Consulte os detalhes na ferramenta. Ampliar a imagem não recupera detalhes ausentes.",
        "Metadados comuns da imagem original, como localização e informações da câmera, são removidos por padrão. A remoção de todos os dados ocultos e a preservação exata dos dados de cor originais não são garantidas."
      ],
      "faq": [
        {
          "question": "As minhas imagens são carregadas num servidor?",
          "answer": "Não. As imagens são lidas, processadas e exportadas diretamente no seu navegador sem carregá-las. As suas edições não são salvas permanentemente e são perdidas quando você fecha a página."
        },
        {
          "question": "Posso cortar e redimensionar uma imagem de uma só vez?",
          "answer": "Sim. No modo de edição individual, selecione a área que deseja manter e defina a largura e a altura. A ferramenta recorta e redimensiona na mesma exportação."
        },
        {
          "question": "A mudança de tamanho de lote irá cortar as minhas imagens?",
          "answer": "Não. O modo batch preserva toda a imagem e sua relação de aspecto original. Para ajustar a composição de uma imagem particular, mude para a edição de imagem única."
        },
        {
          "question": "O que significa \"Não exalte imagens\"?",
          "answer": "Se as suas dimensões-alvo forem maiores que a imagem original, a ferramenta mantém as suas dimensões originais de pixels em vez de ampliá-la. Por exemplo, uma imagem de 800×600 permanece em 800×600 quando o lado máximo é definido para 1200px."
        },
        {
          "question": "A exportação usa a imagem de antevisão menor?",
          "answer": "Não. O espaço de trabalho pode usar uma prévia menor para manter a edição responsiva, mas a imagem final é gerada a partir do arquivo original usando suas configurações atuais de colheita e tamanho."
        },
        {
          "question": "A minha imagem manterá o fundo transparente?",
          "answer": "PNG e WebP suportam transparência, dependendo da imagem fonte e do formato de saída selecionado. JPEG não suporta transparência, então áreas transparentes são preenchidas com uma cor de fundo, que é branca por padrão."
        }
      ]
    },
    "de": {
      "title": "Bilder online zuschneiden und skalieren – Stapelverarbeitung | Tool4Furry",
      "h1": "Bilder zuschneiden und skalieren",
      "description": "Schneide Bilder zu und skaliere sie einzeln oder im Stapel nach Breite, Höhe, längster Seite oder Prozent. Mit PNG, JPEG, WebP und ausgewählten statischen AVIF-Dateien.",
      "intro": "Schneide Bilder zu, skaliere sie oder verarbeite mehrere auf einmal direkt im Browser.",
      "headings": {
        "steps": "So funktioniert’s",
        "limitations": "Unterstützte Formate und Grenzen",
        "faq": "Häufige Fragen"
      },
      "steps": [
        "**Bilder hinzufügen** Wähle Bilder oder ziehe sie in den Arbeitsbereich. Bearbeite einzelne Bilder oder mehrere Dateien im Stapel.",
        "**Zuschneiden und skalieren** Ziehe den Zuschnittbereich an die gewünschte Stelle, wähle ein Seitenverhältnis und lege Größe und Format fest.",
        "**Stapel skalieren** Skaliere mehrere Bilder nach Breite, Höhe, längster Seite oder Prozent und starte die Verarbeitung.",
        "**Prüfen und herunterladen** Vergleiche Originale und Ergebnisse. Lade Bilder einzeln oder erfolgreich verarbeitete Dateien als ZIP herunter."
      ],
      "limitations": [
        "Importiert PNG, JPEG, WebP und unterstütztes statisches AVIF. Exportiert PNG, JPEG und WebP. Animationen sowie manche HDR-Formate und Formate mit hoher Bittiefe werden nicht unterstützt.",
        "Beim Stapelskalieren bleiben das gesamte Bild und sein Seitenverhältnis erhalten. Verwende die Einzelbildbearbeitung für einen anderen Bildausschnitt.",
        "Dateianzahl, Dateigröße und Auflösung sind begrenzt. Die geltenden Limits stehen im Tool. Vergrößern erzeugt keine fehlenden Details.",
        "Gängige Quellmetadaten wie Standort- und Kameradaten werden standardmäßig entfernt. Vollständige Entfernung verborgener Informationen und exakte Farbtreue sind nicht garantiert."
      ],
      "faq": [
        {
          "question": "Werden meine Bilder auf einen Server hochgeladen?",
          "answer": "Nein. Import, Verarbeitung und Export finden lokal im Browser statt. Änderungen werden nicht dauerhaft gespeichert und gehen beim Schließen der Seite verloren."
        },
        {
          "question": "Kann ich ein Bild in einem Schritt zuschneiden und skalieren?",
          "answer": "Ja. Wähle bei der Einzelbildbearbeitung den gewünschten Ausschnitt und lege die Zielbreite und -höhe fest. Beide Schritte fließen in denselben Export ein."
        },
        {
          "question": "Werden Bilder beim Skalieren im Stapel zugeschnitten?",
          "answer": "Nein. Der Stapelmodus erhält das vollständige Bild und sein Seitenverhältnis. Wechsle zur Einzelbildbearbeitung, wenn du den Ausschnitt ändern willst."
        },
        {
          "question": "Was bedeutet „Bilder nicht vergrößern“?",
          "answer": "Ist das Ziel größer als das Original, bleiben die ursprünglichen Pixelmaße erhalten. Ein Bild mit 800 × 600 Pixeln bleibt zum Beispiel bei 800 × 600, wenn du 1.200 px als längste Seite einstellst."
        },
        {
          "question": "Verwendet der Export das kleinere Vorschaubild?",
          "answer": "Nein. Für eine flüssige Bearbeitung kann die Vorschau kleiner sein. Die endgültige Datei wird mit den aktuellen Zuschnitt- und Skalierungseinstellungen aus dem Original erzeugt."
        },
        {
          "question": "Bleibt der transparente Hintergrund erhalten?",
          "answer": "PNG und WebP unterstützen Transparenz abhängig von Quelle und Ausgabeformat. JPEG füllt transparente Bereiche mit einer Hintergrundfarbe. Standardmäßig ist sie weiß."
        }
      ]
    },
    "fr": {
      "title": "Recadrer et redimensionner des images en ligne | Tool4Furry",
      "h1": "Recadrage et redimensionnement d’images",
      "description": "Redimensionnez vos images par lot ou recadrez-les avec des proportions précises. Prévisualisez le résultat et enregistrez les fichiers dans le navigateur.",
      "intro": "Recadrez, redimensionnez ou traitez des images par lot directement dans votre navigateur.",
      "headings": {
        "steps": "Mode d’emploi",
        "limitations": "Formats pris en charge et limites",
        "faq": "Questions fréquentes"
      },
      "steps": [
        "**Ajouter des images** Choisissez des images de votre appareil ou faites-les glisser dans l’outil. Modifiez les images individuellement ou traitez plusieurs fichiers en mode lot.",
        "**Récolte et taille** Faites glisser la surface de la culture pour ajuster la composition, choisissez un rapport d’aspect et définissez vos dimensions et format de sortie préférés.",
        "**Taille du lot** Rédimensionnez plusieurs images en fonction de la largeur, de la hauteur, du côté le plus long ou du pourcentage, puis commencez le traitement.",
        "**Prévisualisation et téléchargement** Comparez les images originales avec leurs résultats. Télécharger des images individuellement ou enregistrer ensemble des fichiers traités avec succès sous forme de ZIP."
      ],
      "limitations": [
        "Importer des images PNG, JPEG, WebP et AVIF statiques pris en charge. Exporter à PNG, JPEG ou WebP. Les images animées et certains formats HDR ou à haute profondeur de bits ne sont pas pris en charge.",
        "Le redimensionnement de lots préserve le cadre complet et le rapport d’aspect de chaque image sans découpage. Utilisez l’édition d’une seule image lorsque vous devez ajuster la composition.",
        "Les limites s’appliquent au nombre, à la taille et à la résolution des fichiers. Voir l’outil pour plus de détails. L’agrandissement d’une image ne rétablit pas les détails manquants.",
        "Les métadonnées de source communes, telles que les informations sur l’emplacement et la caméra, sont supprimées par défaut. La suppression complète des informations cachées ou la conservation exacte des données de couleur originales ne peuvent être garanties."
      ],
      "faq": [
        {
          "question": "Mes images sont-elles envoyées à un serveur ?",
          "answer": "Non. Les images sont lues, traitées et exportées directement dans votre navigateur sans les envoyer à un serveur. Vos modifications ne sont pas sauvegardées définitivement et sont perdues lorsque vous fermez la page."
        },
        {
          "question": "Puis-je couper et redimensionner une image en une seule fois ?",
          "answer": "- Oui, c’est vrai. Dans le mode image unique, sélectionnez la zone que vous souhaitez conserver et définissez la largeur et la hauteur souhaitées. L’outil combine la culture et le redimensionnement en une seule exportation."
        },
        {
          "question": "Le changement de taille des lots va-t-il couper mes images ?",
          "answer": "Le mode lot préserve l’ensemble de l’image et son rapport d’aspect original. Pour ajuster la composition d’une image particulière, passez à l’édition d’une seule image."
        },
        {
          "question": "Qu’est-ce que cela signifie ?",
          "answer": "Si vos dimensions cibles sont plus grandes que l’image d’origine, l’outil conserve ses dimensions originales de pixels au lieu de l’agrandir. Par exemple, une image de 800×600 reste à 800×600 lorsque le côté maximum est fixé à 1200px."
        },
        {
          "question": "L’exportation utilise-t-elle l’image d’aperçu plus petite ?",
          "answer": "Non. L’espace de travail peut utiliser une vue d’avance plus petite pour garder l’édition réactive, mais l’image finale est générée à partir du fichier original en utilisant vos paramètres de culture et de redimensionnement actuels."
        },
        {
          "question": "Mon image conservera- t- elle son fond transparent ?",
          "answer": "PNG et WebP prennent en charge la transparence, en fonction de l’image source et du format de sortie sélectionné. Le JPEG ne prend pas en charge la transparence, de sorte que les zones transparentes sont remplies d’une couleur de fond, qui est blanche par défaut."
        }
      ]
    }
  },
  "image-watermark": {
    "zh-Hant": {
      "title": "線上圖片浮水印工具 - 文字、標誌與批次平鋪 | Tool4Furry",
      "description": "線上為圖片新增文字或 Logo 浮水印，支援批次處理、旋轉平鋪、位置與透明度調整。支援安全靜態 SVG 浮水印素材，匯出 PNG、JPEG、WebP 或受限 AVIF，全部在瀏覽器本機完成。",
      "h1": "圖片浮水印",
      "intro": "為作品新增文字或 Logo 浮水印，即時調整效果，輕鬆批次儲存。",
      "steps": [
        "**新增圖片：** 選擇一張或多張圖片，支援 PNG、JPEG、WebP 和部分靜態 AVIF。",
        "**設定浮水印：** 新增文字或上傳 Logo，調整顏色、透明度和位置。進階模式還可以設定旋轉角度、平鋪密度與浮水印大小。",
        "**預覽與下載：** 即時檢視浮水印效果，選擇輸出格式，批次產生後逐張下載或打包為 ZIP。"
      ],
      "limitations": [
        "支援文字浮水印和 PNG、JPEG、WebP、部分靜態 AVIF 圖片浮水印，也支援符合安全限制的靜態 SVG Logo。複雜 SVG、動畫和部分特殊格式暫不支援。",
        "輸出支援 PNG、JPEG、WebP，以及符合裝置與尺寸限制的 AVIF。JPEG 不支援透明背景，透明區域將使用設定的背景色填充。",
        "圖片只在瀏覽器本機處理，檔案數量、大小及解析度受裝置限制。輸出預設清理常見來源隱私中繼資料。浮水印可以幫助標識作品，但不能保證阻止複製或移除。"
      ],
      "faq": [
        {
          "question": "可以一次給多張圖片新增相同浮水印嗎？",
          "answer": "可以。匯入多張圖片後，統一設定文字或 Logo 浮水印，工具會逐張處理。完成後可以單獨下載，也可以打包為 ZIP。"
        },
        {
          "question": "可以製作傾斜、平鋪的浮水印嗎？",
          "answer": "可以。在進階模式中選擇單個或平鋪浮水印，調整旋轉角度。平鋪模式提供稀疏、標準和密集三種密度，適用於文字與圖片浮水印。"
        },
        {
          "question": "可以使用 SVG Logo 作為浮水印嗎？",
          "answer": "可以使用符合安全限制的靜態 SVG 圖形。工具支援部分常見的向量形狀、路徑和漸層，但不支援指令碼、動畫、外部資源或複雜 SVG 結構。如果檔案無法讀取，可以先將 Logo 轉換為 PNG。"
        },
        {
          "question": "圖片會上傳到伺服器嗎？",
          "answer": "不會。圖片讀取、浮水印預覽、繪製和匯出都在目前瀏覽器中完成，無需上傳。原始圖片不會被修改，產生的檔案由你自行下載儲存。"
        }
      ],
      "headings": {
        "steps": "使用步驟",
        "limitations": "支援格式與限制",
        "faq": "常見問題"
      }
    },
    "ja": {
      "title": "オンライン透かし追加 - 文字・ロゴを複数の画像に一括適用 | Tool4Furry",
      "description": "文字やロゴの透かしを画像にまとめて追加します。回転、繰り返し、位置、不透明度を調整し、PNG、JPEG、WebP、対応する AVIF で保存します。安全な静的 SVG のロゴに対応します。",
      "h1": "画像に透かしを追加",
      "intro": "作品に文字やロゴの透かしを加えます。仕上がりを確認しながら細かく調整し、複数の画像をまとめて保存できます。",
      "headings": {
        "steps": "使い方",
        "limitations": "対応形式と制限",
        "faq": "よくある質問"
      },
      "steps": [
        "**画像の追加** 1つ以上PNG、JPEG、WebPまたはサポートされている静的AVIF画像を選択してください。",
        "**あなたの透かしをカスタマイズする** テキストを追加したり、ロゴをアップロードしたり、色、不透明度、配置を調整します。 高度なモードには、回転、タイルパターン、透かしのサイジングも提供しています。",
        "**プレビューとダウンロード** 結果のライブを参照してください。, 出力形式を選択し、画像を処理する. 個別にまたは一緒にファイルをダウンロード ZIP ."
      ],
      "limitations": [
        "PNG、JPEG、WebP、選択された静的AVIFおよび支持された安全な静的SVGのロゴを使用してテキスト透かしとイメージ透かしをサポートします。 複雑なSVGファイル、アニメーション、およびいくつかの特殊なフォーマットはサポートされていません。",
        "出力PNG、JPEG、WebPおよびAVIFは、出力限界内のサポートされているデバイスにエクスポートします。 JPEGは、透明性をサポートしていません。そのため、選択した背景色で透明領域が満たされています。",
        "処理は、デバイスファイルカウント、サイズおよび解像度の制限に応じて、ブラウザにローカルに配置されます。 一般的なソースプライバシーメタデータはデフォルトで削除されます。 透かしはあなたの仕事を識別できますが、コピーや削除に対する保護を保証することはできません。"
      ],
      "faq": [
        {
          "question": "複数の画像を一度に透かし入れることはできますか?",
          "answer": "はい。複数の画像を追加し、同じテキストまたはロゴの透かし設定をバッチに適用します。個々の結果をダウンロードするか、ZIPとして一緒に保存してください。"
        },
        {
          "question": "回転または透かしの透かしを作ることはできますか?",
          "answer": "はい。アドバンストモードは、シングルとタイルのレイアウト、回転、および3つのタイルの密度をサポートしています:スパース、標準と高密度。 これらのオプションは、テキストと画像の透かしの両方で動作します。"
        },
        {
          "question": "透かしとしてSVGロゴを使うことはできますか?",
          "answer": "サポートされている静的 SVG グラフィックスはロゴとして使用できます。 一般的な形状、パス、および一部のグラデーションがサポートされていますが、スクリプト、アニメーション、外部リソース、複雑なSVG構造が拒否されます。 あなたのSVGがサポートされていない場合は、それを変換しますPNG 最初に。"
        },
        {
          "question": "サーバにアップロードした画像はありますか?",
          "answer": "いいえ。画像は、アップロードせずにブラウザで直接読み込み、プレビュー、処理、およびエクスポートされます。元のファイルは変更されず、結果を保存する場所を選択します。"
        }
      ]
    },
    "ko": {
      "title": "온라인 이미지 워터마크 · 텍스트와 로고 일괄 적용 | Tool4Furry",
      "description": "이미지에 텍스트나 로고 워터마크를 추가합니다. 회전, 반복 패턴, 위치, 불투명도를 조절해 PNG, JPEG, WebP 또는 지원되는 AVIF로 저장하세요. 안전한 정적 SVG 로고도 지원합니다.",
      "h1": "이미지 워터마크",
      "intro": "작품에 텍스트 또는 로고 워터마크를 넣고 세부 설정을 조정하세요. 여러 이미지를 한꺼번에 저장할 수 있습니다.",
      "headings": {
        "steps": "사용 방법",
        "limitations": "지원된 체재 & 제한",
        "faq": "자주 묻는 질문"
      },
      "steps": [
        "**이미지 추가:** PNG, JPEG, WebP 또는 지원되는 정적 AVIF를 한 장 이상 선택하세요.",
        "**워터마크 편집:** 텍스트나 로고를 추가하고 색상, 불투명도와 위치를 조정하세요. 고급 모드에서는 회전, 반복 패턴과 크기도 설정할 수 있습니다.",
        "**미리보기 및 다운로드:** 결과를 보며 출력 형식을 정하고 처리하세요. 개별 파일이나 ZIP으로 저장할 수 있습니다."
      ],
      "limitations": [
        "텍스트 워터마크와 PNG, JPEG, WebP, 지원되는 정적 AVIF 또는 안전한 정적 SVG 로고를 이미지 워터마크로 사용할 수 있습니다. 복잡한 SVG, 애니메이션과 일부 특수 형식은 지원하지 않습니다.",
        "지원되는 기기에서 출력 한도 내의 PNG, JPEG, WebP, AVIF를 내보낼 수 있습니다. JPEG는 투명도를 지원하지 않으므로 선택한 배경색으로 투명 영역을 채웁니다.",
        "브라우저에서 처리하며 파일 수, 크기, 해상도 한도가 적용됩니다. 원본에 있는 일반적인 개인정보 메타데이터를 기본으로 제거합니다. 워터마크는 작품을 식별하는 데 도움이 되지만 복제나 워터마크 제거를 막는다고 보장할 수는 없습니다."
      ],
      "faq": [
        {
          "question": "여러 이미지에 한 번에 워터마크를 넣을 수 있나요?",
          "answer": "예. 여러 이미지를 추가하고 일괄 처리에 동일한 텍스트 또는 로고 워터 마크 설정을 적용합니다. 개별 결과를 다운로드하거나 ZIP로 함께 저장하십시오."
        },
        {
          "question": "워터마크를 회전하거나 반복할 수 있나요?",
          "answer": "예. 고급 모드는 단일 및 타일 레이아웃, 회전 및 세 가지 인화 밀도를 지원합니다. 스파르, 표준 및 디 센스. 이 옵션은 텍스트와 이미지 워터 마크와 함께 작동합니다."
        },
        {
          "question": "SVG 로고를 워터마크로 사용할 수 있나요?",
          "answer": "지원되는 정적 SVG 도표는 로고로 사용될 수 있습니다. 일반적인 모양, 경로 및 몇몇 gradients는 지원되고, 스크립트, 생기, 외부 자원 및 복잡한 SVG 구조는 거절됩니다. 당신의 SVG가 지원되지 않는 경우에, 먼저 PNG로 변환하십시오."
        },
        {
          "question": "이미지가 서버로 업로드되나요?",
          "answer": "아니요. 이미지는 읽고, 미리 보이며, 처리하고 브라우저에서 직접 내보냅니다. 원본 파일은 변경되지 않으며 결과를 저장할 위치를 선택하십시오."
        }
      ]
    },
    "es": {
      "title": "Marca de agua en imágenes en línea – Texto y logotipos por lotes | Tool4Furry",
      "description": "Aplica marcas de agua de texto o logotipos, incluso en mosaico y por lotes.",
      "h1": "Marca de agua en imágenes",
      "intro": "Añadir texto o logo marcadores de agua a su obra de arte, ajustar el resultado, y guardar múltiples imágenes con facilidad.",
      "headings": {
        "steps": "Cómo se usa",
        "limitations": "Compatibilidad y límites",
        "faq": "Preguntas frecuentes"
      },
      "steps": [
        "**Agregar imágenes** Elige una o más PNG, JPEG, WebP o imágenes estáticas soportadas AVIF.",
        "**Personalice su marca de agua** Añadir texto o cargar un logotipo, luego ajustar el color, la opacidad y la colocación. El modo avanzado también ofrece rotación, patrones de baldosas y tamaño de marca de agua.",
        "**Vista previa y descarga** Vea el resultado en directo, elija un formato de salida y procesar sus imágenes. Descargar archivos individualmente o juntos como un ZIP."
      ],
      "limitations": [
        "Soporta marcas de agua de texto y marcadores de imagen utilizando PNG, JPEG, WebP, logos estáticos seleccionados AVIF y logotipos estáticos seguros SVG. Complejo SVG archivos, animaciones y algunos formatos especializados no son compatibles.",
        "Exportaciones PNG, JPEG, WebP y AVIF en dispositivos compatibles dentro de los límites de salida. JPEG no soporta la transparencia, por lo que las áreas transparentes se llenan con el color de fondo seleccionado.",
        "El procesamiento se realiza localmente en su navegador, sujeto a la cuenta de archivo del dispositivo, tamaño y límites de resolución. Los metadatos de privacidad de la fuente común se eliminan por defecto. Los marcadores de agua pueden identificar su trabajo pero no pueden garantizar la protección contra la copia o eliminación."
      ],
      "faq": [
        {
          "question": "¿Puedo marcar varias imágenes a la vez?",
          "answer": "Sí. Agregue múltiples imágenes y aplique el mismo texto o marca de agua al lote. Descargue los resultados individuales o guárdalos juntos como un ZIP."
        },
        {
          "question": "¿Puedo crear marcas de agua rotas o de baldosas?",
          "answer": "Sí. El modo avanzado admite diseños individuales y de baldosas, rotación y tres densidades de nivel: Sparse, Standard y Dense. Estas opciones funcionan tanto con marcadores de texto como de imagen."
        },
        {
          "question": "¿Puedo usar un logotipo SVG como marca de agua?",
          "answer": "Los gráficos estáticos SVG soportados pueden utilizarse como logotipos. Se aceptan formas, caminos y algunos gradientes, mientras que los scripts, animaciones, recursos externos y estructuras complejas SVG. Si su SVG no es compatible, conviértelo a PNG primero."
        },
        {
          "question": "¿Mis imágenes están subidas a un servidor?",
          "answer": "No. Las imágenes se leen, previsualizan, procesan y exportan directamente en su navegador sin subirlas. Sus archivos originales permanecen inalterados, y usted elige dónde guardar los resultados."
        }
      ]
    },
    "pt-BR": {
      "title": "Adicionar marca-d’água a imagens online e em lote | Tool4Furry",
      "description": "Aplique marcas-d’água de texto ou logotipo em lote, com rotação, repetição, posição e opacidade. Exporte PNG, JPEG, WebP e AVIF compatível. Aceita logotipos SVG estáticos seguros.",
      "h1": "Marca-d’água em imagens",
      "intro": "Adicione uma marca-d’água de texto ou logotipo às suas imagens. Ajuste o resultado e salve várias imagens de uma vez.",
      "headings": {
        "steps": "Como usar",
        "limitations": "Formatos e limitações",
        "faq": "Perguntas frequentes"
      },
      "steps": [
        "**Adicionar imagens** Escolha uma ou mais imagens PNG, JPEG, WebP ou AVIF estáticas suportadas.",
        "**Personalize a marca-d’água.** Adicione texto ou selecione um logotipo e ajuste a cor, a opacidade e a posição. O modo avançado também oferece rotação, repetição e ajuste do tamanho da marca-d’água.",
        "**Confira e baixe.** Veja o resultado ao vivo, selecione um formato de saída e processe as imagens. Baixe os arquivos separados ou em um ZIP."
      ],
      "limitations": [
        "Suporta marcas de água de texto e marcas de água de imagem usando PNG, JPEG, WebP, AVIF estático selecionado e logos SVG estáticos seguros suportados. Arquivos SVG complexos, animações e alguns formatos especializados não são suportados.",
        "Exporta PNG, JPEG, WebP e AVIF em dispositivos suportados dentro dos limites de saída. JPEG não suporta transparência, por isso áreas transparentes são preenchidas com a cor de fundo selecionada.",
        "O processamento ocorre localmente no seu navegador, sujeito a limites de número de arquivos, tamanho e resolução do dispositivo. Os metadados de privacidade de fonte comum são removidos por padrão. As marcas de água podem identificar o seu trabalho, mas não podem garantir proteção contra cópia ou remoção."
      ],
      "faq": [
        {
          "question": "Posso marcar várias imagens ao mesmo tempo?",
          "answer": "Sim. Adicione as imagens e aplique as mesmas configurações de marca-d’água de texto ou logotipo a todo o lote. Baixe os resultados separados ou em um ZIP."
        },
        {
          "question": "Posso criar marcas de água rotadas ou azulejos?",
          "answer": "Sim. O modo avançado suporta layouts simples e azulejos, rotação e três densidades de azulejos: Sparse, Standard e Dense. Estas opções funcionam com marcas de água de texto e imagem."
        },
        {
          "question": "Posso usar um logotipo em SVG como marca-d’água?",
          "answer": "Você pode usar como logotipo um SVG estático compatível. A ferramenta aceita formas comuns, caminhos e alguns gradientes. Scripts, animações, recursos externos e estruturas complexas de SVG são rejeitados. Se o seu SVG não for aceito, converta-o primeiro para PNG."
        },
        {
          "question": "As minhas imagens são carregadas num servidor?",
          "answer": "Não. As imagens são lidas, visualizadas, processadas e exportadas diretamente no seu navegador sem carregá-las. Os seus arquivos originais permanecem inalterados e você escolhe onde salvar os resultados."
        }
      ]
    },
    "de": {
      "title": "Wasserzeichen online hinzufügen – Text, Logo und Stapelverarbeitung | Tool4Furry",
      "description": "Füge Bildern Text- oder Logo-Wasserzeichen hinzu. Passe Drehung, Kachelung, Position und Deckkraft an und exportiere PNG, JPEG, WebP oder unterstütztes AVIF. Sichere statische SVG-Logos werden unterstützt.",
      "h1": "Wasserzeichen für Bilder",
      "intro": "Versieh deine Bilder mit Text- oder Logo-Wasserzeichen, passe das Ergebnis in der Vorschau an und speichere mehrere Dateien auf einmal.",
      "headings": {
        "steps": "So funktioniert’s",
        "limitations": "Unterstützte Formate und Grenzen",
        "faq": "Häufige Fragen"
      },
      "steps": [
        "**Bilder hinzufügen** Wähle PNG-, JPEG-, WebP- oder unterstützte statische AVIF-Bilder aus.",
        "**Wasserzeichen gestalten** Füge Text oder ein Logo hinzu und passe Farbe, Deckkraft und Position an. Im erweiterten Modus gibt es zusätzlich Drehung, Kachelung und Größe.",
        "**Prüfen und herunterladen** Prüfe die Live-Vorschau, wähle ein Ausgabeformat und verarbeite die Bilder. Lade die Dateien einzeln oder als ZIP herunter."
      ],
      "limitations": [
        "Unterstützt Text und Bilder als Wasserzeichen sowie PNG, JPEG, WebP, ausgewählte statische AVIF-Dateien und sichere statische SVG-Logos. Komplexe SVGs, Animationen und manche Sonderformate werden nicht unterstützt.",
        "Gibt PNG, JPEG, WebP und je nach Gerät und Abmessungen AVIF aus. JPEG unterstützt keine Transparenz. Transparente Flächen werden mit der gewählten Hintergrundfarbe gefüllt.",
        "Die Verarbeitung läuft lokal im Browser und unterliegt den Gerätelimits für Dateianzahl, Größe und Auflösung. Gängige private Quellmetadaten werden standardmäßig entfernt. Wasserzeichen können Werke kennzeichnen, garantieren aber keinen Schutz vor Kopieren oder Entfernen."
      ],
      "faq": [
        {
          "question": "Kann ich mehrere Bilder mit demselben Wasserzeichen versehen?",
          "answer": "Ja. Füge mehrere Bilder hinzu und wende dieselben Text- oder Logo-Einstellungen auf alle an. Lade Ergebnisse einzeln oder als ZIP herunter."
        },
        {
          "question": "Kann ich ein Wasserzeichen drehen oder kacheln?",
          "answer": "Ja. Im erweiterten Modus stehen Einzel- und Kachellayout, Drehung und drei Dichten zur Wahl. Die Einstellungen gelten für Text und Bild."
        },
        {
          "question": "Kann ich ein SVG-Logo als Wasserzeichen verwenden?",
          "answer": "Ja, wenn es eine unterstützte statische SVG-Grafik ist. Gängige Formen, Pfade und manche Farbverläufe werden unterstützt. Skripte, Animationen, externe Ressourcen und komplexe Strukturen werden abgelehnt. Wandle ein nicht unterstütztes SVG zuerst in PNG um."
        },
        {
          "question": "Werden meine Bilder auf einen Server hochgeladen?",
          "answer": "Nein. Import, Vorschau, Verarbeitung und Export laufen direkt im Browser. Die Originaldateien bleiben unverändert und du legst fest, wo die Ergebnisse gespeichert werden."
        }
      ]
    },
    "fr": {
      "title": "Ajouter un filigrane texte ou logo à des images en ligne | Tool4Furry",
      "description": "Ajoutez du texte ou un logo en filigrane, ajustez sa taille, sa position et son opacité, puis traitez vos images par lot.",
      "h1": "Filigrane sur image",
      "intro": "Ajoutez un texte ou un logo en filigrane à vos créations, affinez le résultat et enregistrez plusieurs images à la fois.",
      "headings": {
        "steps": "Mode d’emploi",
        "limitations": "Formats pris en charge et limites",
        "faq": "Questions fréquentes"
      },
      "steps": [
        "**Ajouter des images** Choisissez une ou plusieurs images PNG, JPEG, WebP ou AVIF statiques prises en charge.",
        "**Personnalisez votre filigrane** Ajoutez du texte ou importez un logo, puis ajustez la couleur, l’opacité et le placement. Le mode avancé offre également une rotation, des motifs en carreaux et une taille de filigranes.",
        "**Prévisualisation et téléchargement** Voir le résultat en direct, choisir un format de sortie, et traiter vos images. Télécharger des fichiers individuellement ou ensemble sous forme de ZIP."
      ],
      "limitations": [
        "Prend en charge les filigranes de texte et les filigranes d’image en utilisant PNG, JPEG, WebP, AVIF statique sélectionné et les logos SVG statiques sécurisés pris en charge. Les fichiers SVG complexes, les animations et certains formats spécialisés ne sont pas pris en charge.",
        "Exporte PNG, JPEG, WebP et AVIF sur les appareils pris en charge dans les limites de sortie. Le JPEG ne supporte pas la transparence, de sorte que les zones transparentes sont remplies de la couleur de fond sélectionnée.",
        "Le traitement a lieu localement dans votre navigateur, sous réserve du nombre de fichiers de l’appareil, des limites de taille et de résolution. Les métadonnées de confidentialité de la source commune sont supprimées par défaut. Les filigranes peuvent identifier votre travail mais ne peuvent pas garantir une protection contre la copie ou la suppression."
      ],
      "faq": [
        {
          "question": "Puis-je marquer plusieurs images à la fois ?",
          "answer": "- Oui, c’est vrai. Ajoutez plusieurs images et appliquez les mêmes paramètres de filigranes du texte ou du logo au lot. Télécharger des résultats individuels ou les enregistrer ensemble sous forme de ZIP."
        },
        {
          "question": "Puis-je créer des jetons d’eau tournés ou en carreaux ?",
          "answer": "- Oui, c’est vrai. Le mode avancé prend en charge la mise en page simple et en carreaux, la rotation et trois densités de carreaux : Sparse, Standard et Dense. Ces options fonctionnent à la fois avec des filigranes de texte et d’image."
        },
        {
          "question": "Puis-je utiliser un logo SVG comme filigranes ?",
          "answer": "Les graphiques SVG statiques pris en charge peuvent être utilisés comme logos. Des formes, des chemins et certains dégradés communs sont pris en charge, tandis que des scripts, des animations, des ressources externes et des structures SVG complexes sont rejetés. Si votre SVG n’est pas pris en charge, convertissez-le en PNG en premier."
        },
        {
          "question": "Mes images sont-elles envoyées à un serveur ?",
          "answer": "Non. Les images sont lues, prévisualisées, traitées et exportées directement dans votre navigateur sans les envoyer à un serveur. Vos fichiers originaux restent inchangés, et vous choisissez où enregistrer les résultats."
        }
      ]
    }
  },
  "images-to-pdf": {
    "zh-Hant": {
      "title": "線上圖片轉 PDF 工具 - 拖曳排序並在瀏覽器中產生 | Tool4Furry",
      "description": "將多張 PNG、JPG 或 JPEG 圖片合成為一份 PDF。支援圖片預覽、拖曳排序、放大檢視和繼續新增，保留圖片原始比例，所有處理均在瀏覽器本機完成，無需上傳檔案。",
      "h1": "圖片轉 PDF",
      "intro": "把圖片排成想要的順序，再合成一份 PDF。預覽、調整頁序，然後產生下載。",
      "steps": [
        "**新增圖片：** 選擇或拖入 PNG、JPEG 圖片，可以一次新增多張，也可以繼續追加。",
        "**整理順序：** 在圖片圖庫中拖曳調整頁序，按一下預覽檢視細節，移除不需要的圖片。",
        "**產生 PDF：** 按一下「產生 PDF」，瀏覽器會按照目前圖片順序建立多頁文件。",
        "**下載檔案：** 產生完成後按一下「下載 PDF」，儲存至本機裝置。"
      ],
      "limitations": [
        "支援靜態 PNG、JPG/JPEG 圖片，一張圖片對應 PDF 中的一頁。",
        "圖片按圖庫順序產生 PDF，保留原始寬高比例，並處理受支援的圖片方向與透明度。",
        "對尺寸特別大的圖片，可能按比例調整 PDF 頁面座標以適配文件格式，不因此自動降低原始圖片像素精度。",
        "不設定固定的圖片張數或累計體積配額；實際可處理規模取決於瀏覽器解碼能力、裝置記憶體及 PDF 庫能力。",
        "損壞、無法解碼或超出實際處理能力的圖片可能導致產生失敗。圖片和排序會保留，便於檢查與重試。",
        "圖片讀取、預覽和 PDF 產生均在瀏覽器本機完成，不上傳或持久儲存。PDF 可能保留部分來源圖片資料或中繼資料，不承諾自動清除隱私資訊。"
      ],
      "faq": [
        {
          "question": "圖片會上傳到伺服器嗎？",
          "answer": "不會。圖片讀取、縮圖預覽、排序和 PDF 產生都在目前瀏覽器中完成，Tool4Furry 不會接收或持久儲存這些圖片。"
        },
        {
          "question": "可以調整圖片在 PDF 中的順序嗎？",
          "answer": "可以。直接在圖庫中拖曳圖片，就能調整最終 PDF 的頁序。也可以放大預覽或移除圖片。產生結果始終按照目前圖庫順序排列。"
        },
        {
          "question": "會壓縮、裁切或縮小我的圖片嗎？",
          "answer": "工具不會為了適配頁面而自動裁切圖片或降低原始圖片像素精度。對於特別大的圖片，可能僅按比例調整 PDF 頁面座標。JPEG 和 PNG 使用現有的直接內嵌流程，不是圖片壓縮工具。"
        },
        {
          "question": "為什麼有些圖片無法產生 PDF？",
          "answer": "圖片可能已損壞、編碼不受支援，或者超出目前瀏覽器與裝置的解碼、記憶體或 PDF 產生能力。可以移除有問題的圖片後重試。工具不會因為超過舊的建議圖片數量而直接拒絕。"
        }
      ]
    },
    "ja": {
      "title": "画像から PDF を作成 - PNG・JPEG をドラッグして並べ替え | Tool4Furry",
      "description": "PNG と JPEG をまとめてひとつの PDF に変換します。プレビューを見ながら画像をドラッグして並べ替え、アップロードせずにブラウザーからダウンロードできます。",
      "h1": "画像を PDF に変換",
      "intro": "画像を好きな順番に並べ、プレビューで確認してから、ブラウザー内でひとつの PDF にまとめます。",
      "steps": [
        "**画像の追加** 選択またはドロップ PNG または JPEG イメージ. 一度に複数のファイルを追加したり、後で追加.",
        "**ページを整理する** 画像をドラッグして並べ替え、より大きなプレビューを開き、不要な画像を削除します。",
        "**作成する PDF** Create PDF を選択して、現在の順序で画像を結合します。",
        "**ダウンロード** 処理が完了したら、ダウンロードを選択して保存しますPDF。"
      ],
      "limitations": [
        "静的 PNG と JPEG イメージをサポートします。 各画像は 1 つ PDF ページになります。",
        "各画像のアスペクト比とともに、ギャラリー順にイメージを合わせます。各イメージのアスペクト比と共に、透明性と透明性を保ちます。",
        "非常に大きなページでは、元画像の画素を間引かずに、PDF 上のページ寸法を縦横比を保ったまま縮小することがあります。",
        "固定イメージカウントや、ファイルサイズ合計のクォータは対象外です。 実用的な容量は、ブラウザのデコード、利用可能なメモリに依存し、 PDF ライブラリ機能。",
        "破損した画像、未対応の画像、処理負荷が大きすぎる画像ではエラーになることがあります。選択した画像と並び順は保持されるので、そのまま再試行できます。",
        "ファイルがアップロードや永続的なストレージなしでブラウザでローカルに処理されます。 ソースイメージデータまたはメタデータは、PDFに埋め込まれている場合があります。"
      ],
      "faq": [
        {
          "question": "サーバにアップロードした画像はありますか?",
          "answer": "いいえ。画像の読み込み、プレビュー、注文、およびPDF 生成はすべてブラウザでローカルに行われます。 Tool4Furry ファイルが受信または永続的に保存されません。"
        },
        {
          "question": "注文PDFページを変更できますか?",
          "answer": "はい。ギャラリーで好みの注文に画像をドラッグします。個々の画像をプレビューしたり、削除したりすることができますPDF。出力は現在のギャラリーの注文に従います。"
        },
        {
          "question": "ツールは画像を圧縮、クロップ、またはサイズ変更しますか?",
          "answer": "ページに合わせて、自動的にクロップやダウンサンプルのソースイメージピクセルは使用しません。非常に大きなPDFページは、比例してスケールされたページ座標を使用するかもしれません。PNGとJPEGファイルは、既存の直接埋め込むプロセスに従います。"
        },
        {
          "question": "一部の画像からPDFを作成できないのはなぜですか?",
          "answer": "ファイルが破損したり、サポートされていないエンコーディングを使用したり、ブラウザのデコード、メモリ、またはPDF - 生成機能を超えることがあります。 問題のあるイメージを削除し、もう一度試してみてください。 古い提案されたバッチサイズのしきい値は、拒絶反応の制限はありません。"
        }
      ]
    },
    "ko": {
      "title": "PNG·JPEG 이미지 PDF 변환 | Tool4Furry",
      "description": "PNG와 JPEG 이미지의 순서를 드래그로 바꾸고 미리 본 뒤 PDF 하나로 저장하세요. 브라우저에서 처리하며 업로드할 필요가 없습니다.",
      "h1": "이미지를 PDF로",
      "intro": "이미지를 원하는 순서로 정렬하고 미리 본 다음 브라우저에서 PDF 문서 하나로 변환하세요.",
      "steps": [
        "**이미지 추가:** PNG나 JPEG를 선택하거나 끌어 놓으세요. 나중에 파일을 추가할 수도 있습니다.",
        "**페이지 정리:** 이미지를 드래그해 순서를 바꾸고 크게 미리 보거나 필요 없는 이미지를 제거하세요.",
        "**PDF 만들기:** 현재 순서대로 이미지를 하나의 PDF로 합치세요.",
        "**다운로드:** 처리가 끝나면 PDF를 저장하세요."
      ],
      "limitations": [
        "정적 지원 PNG 및 JPEG 이미지. 각 이미지는 하나가됩니다 PDF 페이지.",
        "이미지는 갤러리 순서를 따릅니다. 지원되는 오리엔테이션 및 투명성은 각 이미지의 종횡비와 함께 보존됩니다.",
        "매우 큰 페이지는 소스 이미지 픽셀을 다운 샘플링하지 않고 그들의 PDF 좌표 치수를 잽니다.",
        "고정 이미지 계정 또는 전체 파일 크기 할당량은 부과됩니다. 실제 용량은 브라우저 디코딩, 사용 가능한 메모리 및 PDF 라이브러리 기능에 따라 다릅니다.",
        "손상된, 지원되지 않는 또는 과도한 수요 이미지는 실패할지도 모릅니다. 당신의 이미지 선택 및 순서는 이렇게 당신 retry 할 수 있습니다 유지됩니다.",
        "파일은 업로드 또는 영구 저장없이 브라우저에서 로컬로 처리됩니다. 일부 소스 이미지 데이터 또는 메타데이터는 PDF에 포함될 수 있습니다."
      ],
      "faq": [
        {
          "question": "이미지가 서버로 업로드되나요?",
          "answer": "아니요. 이미지 읽기, 미리보기, 순서 변경과 PDF 생성은 모두 브라우저에서 이루어집니다. Tool4Furry는 파일을 받거나 영구 저장하지 않습니다."
        },
        {
          "question": "PDF 페이지 순서를 바꿀 수 있나요?",
          "answer": "예. 갤러리에서 선호하는 순서로 드래그 이미지. PDF를 만들기 전에 개별 이미지를 미리 볼 수 있습니다. 출력은 현재 갤러리 순서를 따릅니다."
        },
        {
          "question": "이미지를 압축하거나 자르거나 크기를 바꾸나요?",
          "answer": "페이지 크기에 맞추려고 원본 이미지를 자동으로 자르거나 픽셀 수를 줄이지 않습니다. 페이지가 매우 크면 페이지 좌표를 같은 비율로 줄일 수 있습니다. PNG와 JPEG는 이미지 데이터를 PDF에 직접 삽입하는 방식으로 처리합니다."
        },
        {
          "question": "일부 이미지로 PDF를 만들 수 없는 이유는 무엇인가요?",
          "answer": "파일이 손상되었거나 지원하지 않는 방식으로 인코딩되었거나, 브라우저의 디코딩, 메모리 또는 PDF 생성 한도를 초과했을 수 있습니다. 문제가 있는 이미지를 제거하고 다시 시도하세요. 이전에 안내하던 권장 일괄 처리 크기는 파일을 거부하는 고정 기준이 아닙니다."
        }
      ]
    },
    "es": {
      "title": "Imágenes a PDF en línea – Convertir PNG y JPEG en documentos PDF | Tool4Furry",
      "description": "Crea un PDF de varias páginas respetando las proporciones de tus imágenes.",
      "h1": "Imágenes a PDF",
      "intro": "Arregle sus imágenes en el orden que desee, previsualicelas y conviertalas en un solo PDF en su navegador.",
      "steps": [
        "**Agregar imágenes** Elija o suelte imágenes PNG o JPEG. Agregue múltiples archivos de inmediato o anexa más tarde.",
        "**Arreglar las páginas** Arrastre imágenes para reordenarlos, abra una vista previa más grande, o retire imágenes no deseadas.",
        "**Crear un PDF** Seleccione Crear PDF para combinar las imágenes en su orden actual.",
        "**Descargar** Al terminar el procesamiento, seleccione Descargar para guardar su PDF."
      ],
      "limitations": [
        "Admite imágenes estáticas PNG y JPEG. Cada imagen se convierte en una página PDF.",
        "Las imágenes siguen el orden de la galería. Se conserva la orientación y la transparencia compatibles, junto con la relación de aspecto de cada imagen.",
        "Las páginas muy grandes pueden tener sus PDF dimensiones coordinadas escaladas proporcionalmente sin minimizar los píxeles de imagen fuente.",
        "No se impone una cuota fija de imagen o tamaño total. La capacidad práctica depende de la decodificación del navegador, la memoria disponible y PDF las capacidades de biblioteca.",
        "Las imágenes dañadas, no soportadas o excesivamente exigentes pueden fallar. Su selección y orden de imagen se conservan para que pueda volver a entrar.",
        "Los archivos se procesan localmente en su navegador sin cargas ni almacenamiento persistente. Algunos datos de imagen fuente o metadatos pueden permanecer incrustados en el PDF."
      ],
      "faq": [
        {
          "question": "¿Mis imágenes están subidas a un servidor?",
          "answer": "No. La lectura de imágenes, previsualizaciones, pedidos y PDF generación todo sucede localmente en su navegador. Tool4Furry no recibe o almacena constantemente sus archivos."
        },
        {
          "question": "¿Puedo cambiar el orden de las páginas PDF?",
          "answer": "Sí. Arrastre imágenes en su orden preferido en la galería. Puede prever o eliminar imágenes individuales antes de crear el PDF. La salida sigue el orden actual de la galería."
        },
        {
          "question": "¿La herramienta comprime, recorta o redimensiona mis imágenes?",
          "answer": "No recorta automáticamente ni reduce los píxeles de imagen fuente para caber en una página. Las páginas muy grandes PDF pueden usar coordenadas de página proporcionalmente escaladas. PNG y JPEG archivos siguen el proceso de creación directa existente."
        },
        {
          "question": "¿Por qué no puedo crear un PDF de algunas imágenes?",
          "answer": "Un archivo puede ser dañado, utilizar una codificación no soportada, o exceder las capacidades de decodificación, memoria o PDF de su navegador. Eliminar la imagen problemática e intentar de nuevo. Los antiguos umbrales sugeridos para el tamaño del lote no son límites de rechazo duro."
        }
      ]
    },
    "pt-BR": {
      "title": "Converter imagens em PDF e organizar páginas | Tool4Furry",
      "description": "Reúna imagens PNG e JPEG em um PDF. Confira as prévias, arraste para reordenar e baixe o resultado no navegador, sem enviar os arquivos.",
      "h1": "Imagens para PDF",
      "intro": "Organize e confira suas imagens na ordem desejada. Depois, reúna todas em um PDF no próprio navegador.",
      "steps": [
        "**Adicionar imagens** Escolha ou solte imagens PNG ou JPEG. Adicione vários arquivos de uma só vez ou adicione mais mais depois.",
        "**Arranjar páginas** Arraste imagens para reordená-las, abra uma prévia maior ou remova imagens indesejadas.",
        "**Criar um PDF** Selecione Criar PDF para combinar as imagens na ordem atual.",
        "**Baixar** Quando o processamento terminar, selecione Baixar para salvar o PDF."
      ],
      "limitations": [
        "Suporta imagens estáticas PNG e JPEG. Cada imagem se torna uma página PDF.",
        "As imagens seguem a ordem da galeria. A orientação e a transparência suportadas são preservadas, juntamente com a relação de aspecto de cada imagem.",
        "Páginas muito grandes podem ter as suas dimensões de coordenadas PDF dimensionadas proporcionalmente sem diminuir a amostragem dos pixels da imagem fonte.",
        "Não é imposta uma quantidade fixa de imagens ou uma quota de tamanho total de arquivo. A capacidade prática depende da decodificação do navegador, da memória disponível e das capacidades da biblioteca PDF.",
        "Imagens danificadas, incompatíveis ou que exigem recursos demais podem falhar. A seleção e a ordem das imagens são mantidas para uma nova tentativa.",
        "Os arquivos são processados localmente no seu navegador sem uploads ou armazenamento persistente. Alguns dados de imagem de origem ou metadados podem permanecer incorporados no PDF."
      ],
      "faq": [
        {
          "question": "As minhas imagens são carregadas num servidor?",
          "answer": "Não. A leitura das imagens, as prévias, a organização e a geração do PDF ocorrem localmente, no seu navegador. O Tool4Furry não recebe nem armazena seus arquivos de forma persistente."
        },
        {
          "question": "Posso alterar a ordem das páginas PDF?",
          "answer": "Sim. Arraste imagens na sua ordem preferida na galeria. Você pode visualizar ou remover imagens individuais antes de criar o PDF. A saída segue a ordem atual da galeria."
        },
        {
          "question": "A ferramenta comprime, corta ou redimensiona as minhas imagens?",
          "answer": "Não corta ou diminui automaticamente os pixels de imagem fonte para se encaixar em uma página. Páginas PDF muito grandes podem usar coordenadas de página proporcionalmente dimensionadas."
        },
        {
          "question": "Por que não posso criar um PDF a partir de algumas imagens?",
          "answer": "Um arquivo pode ser danificado, usar uma codificação não suportada ou exceder as capacidades de decodificação, memória ou geração de PDF do seu navegador. Retire a imagem problemática e tente novamente. Os velhos limites de tamanho de lote sugeridos não são limites de rejeição rígidos."
        }
      ]
    },
    "de": {
      "title": "Bilder in PDF umwandeln – Vorschau und Seitenreihenfolge | Tool4Furry",
      "description": "Kombiniere PNG- und JPEG-Bilder zu einem PDF. Prüfe die Vorschau, sortiere die Seiten per Ziehen und speichere das PDF lokal im Browser.",
      "h1": "Bilder in PDF umwandeln",
      "intro": "Bring deine Bilder in die gewünschte Reihenfolge, prüfe die Vorschau und erstelle daraus ein PDF.",
      "steps": [
        "**Bilder hinzufügen** Wähle PNG- oder JPEG-Dateien aus oder ziehe sie in den Arbeitsbereich. Du kannst mehrere Dateien auf einmal und später weitere hinzufügen.",
        "**Seiten sortieren** Ändere die Reihenfolge per Ziehen, öffne eine größere Vorschau oder entferne einzelne Bilder.",
        "**PDF erstellen** Klicke auf „PDF erstellen“, um die Bilder in der aktuellen Reihenfolge zusammenzufügen.",
        "**Herunterladen** Sobald die Verarbeitung fertig ist, kannst du dein PDF speichern."
      ],
      "limitations": [
        "Unterstützt statische PNG- und JPEG-Bilder. Jedes Bild ergibt eine PDF-Seite.",
        "Die Reihenfolge der Galerie bestimmt die Seitenfolge. Unterstützte Ausrichtung und Transparenz sowie das Seitenverhältnis jedes Bildes bleiben erhalten.",
        "Bei sehr großen Seiten kann das Tool die PDF-Seitenkoordinaten proportional verkleinern. Die Pixelauflösung der Quellbilder bleibt erhalten.",
        "Es gibt keine feste Quote für Bildanzahl oder Gesamtgröße. Die Kapazität hängt von der Dekodierung im Browser, dem freien Speicher und der PDF-Bibliothek ab.",
        "Beschädigte, nicht unterstützte oder zu aufwendige Bilder können fehlschlagen. Auswahl und Reihenfolge bleiben für einen weiteren Versuch erhalten.",
        "Die Dateien werden lokal im Browser verarbeitet und weder hochgeladen noch dauerhaft gespeichert. Teile der ursprünglichen Bilddaten oder Metadaten können im PDF eingebettet bleiben."
      ],
      "faq": [
        {
          "question": "Werden meine Bilder auf einen Server hochgeladen?",
          "answer": "Nein. Bildimport, Vorschau, Sortierung und PDF-Erstellung finden im Browser statt. Tool4Furry erhält deine Dateien nicht und speichert sie nicht dauerhaft."
        },
        {
          "question": "Kann ich die Seitenreihenfolge ändern?",
          "answer": "Ja. Ziehe die Bilder in der Galerie in die gewünschte Reihenfolge. Vor der Erstellung kannst du Bilder einzeln ansehen oder entfernen. Die Ausgabe folgt der aktuellen Galeriereihenfolge."
        },
        {
          "question": "Verändert das Tool den Ausschnitt, die Auflösung oder die Komprimierung meiner Bilder?",
          "answer": "Das Tool schneidet Bilder für die Seite nicht automatisch zu und verringert ihre Pixelauflösung nicht. Sehr große PDF-Seiten können proportional skalierte Seitenkoordinaten verwenden. PNG und JPEG werden direkt eingebettet."
        },
        {
          "question": "Warum kann ich manche Bilder nicht in PDF umwandeln?",
          "answer": "Eine Datei kann beschädigt, anders kodiert oder zu groß für die Dekodierung, den Speicher oder die PDF-Erstellung deines Browsers sein. Entferne das betroffene Bild und versuche es erneut. Frühere Richtwerte für die Stapelgröße sind keine festen Grenzwerte."
        }
      ]
    },
    "fr": {
      "title": "Convertir des images en PDF en ligne et organiser les pages | Tool4Furry",
      "description": "Créez un PDF à partir de plusieurs images. Vérifiez leur ordre, ajustez la présentation des pages et téléchargez le document.",
      "h1": "Images vers PDF",
      "intro": "Placez vos images dans l’ordre souhaité, prévisualisez-les et réunissez-les dans un seul PDF directement dans votre navigateur.",
      "steps": [
        "**Ajouter des images** Choisissez ou laissez tomber les images PNG ou JPEG. Ajoutez plusieurs fichiers à la fois ou ajoutez plus tard.",
        "**Arrangez les pages** Faites glisser les images pour les réorganiser, ouvrez une vue d’avance plus grande ou supprimez les images indésirables.",
        "**Créer un PDF** Sélectionnez Créer PDF pour combiner les images dans leur ordre actuel.",
        "**Télécharger** Lorsque le traitement est terminé, sélectionnez Télécharger pour enregistrer votre PDF."
      ],
      "limitations": [
        "Prend en charge les images PNG et JPEG statiques. Chaque image devient une page PDF.",
        "Les images suivent l’ordre de la galerie. L’orientation et la transparence soutenues sont préservées, ainsi que le rapport d’aspect de chaque image.",
        "Les pages très grandes peuvent avoir leurs dimensions de coordonnées PDF dimensionnées proportionnellement sans réduire les pixels d’image source.",
        "Il n’y a pas de quota fixe pour le nombre d’images ou la taille totale des fichiers. La capacité pratique dépend du décodage du navigateur, de la mémoire disponible et des capacités de la bibliothèque PDF.",
        "Des images endommagées, non prises en charge ou trop exigeantes peuvent échouer. Votre sélection d’image et votre ordre sont conservés pour que vous puissiez réessayer.",
        "Les fichiers sont traités localement dans votre navigateur sans envoi à un serveur ni stockage permanent. Certaines données d’image source ou métadonnées peuvent rester intégrées dans le PDF."
      ],
      "faq": [
        {
          "question": "Mes images sont-elles envoyées à un serveur ?",
          "answer": "Non. La lecture d’images, les prévisualisations, la commande et la génération de PDF se produisent tous localement dans votre navigateur. Tool4Furry ne reçoit pas ou ne stocke pas constamment vos fichiers."
        },
        {
          "question": "Puis-je modifier l’ordre des pages PDF ?",
          "answer": "- Oui, c’est vrai. Tirez les images dans votre ordre préféré dans la galerie. Vous pouvez prévisualiser ou supprimer des images individuelles avant de créer le PDF. La sortie suit l’ordre actuel de la galerie."
        },
        {
          "question": "L’outil comprime, coupe ou redimensionne mes images ?",
          "answer": "Il ne coupe ni ne diminue automatiquement les pixels d’image source pour correspondre à une page. Les pages PDF très grandes peuvent utiliser des coordonnées de pages à l’échelle proportionnelle. Les fichiers PNG et JPEG suivent le processus d’intégration directe existant."
        },
        {
          "question": "Pourquoi je ne peux pas créer un PDF à partir de certaines images ?",
          "answer": "Un fichier peut être endommagé, utiliser un codage non pris en charge ou dépasser les capacités de décodage, de mémoire ou de génération de PDF de votre navigateur. Supprimez l’image problématique et réessayez. Les anciens seuils de taille de lot suggérés ne sont pas des limites de rejet dures."
        }
      ]
    }
  },
  "json-formatter": {
    "zh-Hant": {
      "title": "線上 JSON 格式化工具 - 驗證、壓縮與樹狀檢視 | Tool4Furry",
      "description": "線上格式化、壓縮和校驗 JSON。支援語法上色、錯誤行列定位、可摺疊樹形結構瀏覽與複製下載，保留大整數及原始數字字面量，全部在瀏覽器本機完成。",
      "h1": "JSON 格式化",
      "intro": "貼上或匯入 JSON，即時檢查語法並檢視格式化結果。還可以壓縮內容，或透過樹形檢視瀏覽資料結構。",
      "steps": [
        "**新增 JSON：**在編輯器中輸入或貼上 JSON，也可以匯入 .json 檔案。首次開啟時提供可直接使用的示例。",
        "**檢查語法：**工具自動校驗 JSON。出現錯誤時，檢視診斷資訊並按一下行列位置前往到對應內容。",
        "**格式化與瀏覽：**選擇格式化或壓縮。進階模式可以調整縮排，並在程式碼與只讀樹形檢視之間切換。",
        "**複製與下載：**確認結果有效後，複製完整 JSON，或下載為 .json 檔案。"
      ],
      "limitations": [
        "支援標準 JSON 的校驗、格式化和壓縮，包括物件、陣列、字串、數字、布林值及 null。不支援 JSON 註釋、尾隨逗號或 JSON5 語法。",
        "格式化與壓縮會保留原始數字字面量、合法字串轉義、欄位順序和重複欄位，不會透過 JavaScript 數值轉換靜默改變大整數。",
        "快速模式預設使用 2 空格格式化；進階模式支援 2 / 4 空格縮排，以及只讀樹形瀏覽。樹形檢視不能直接修改 JSON。",
        "支援讀取最大 32 MiB 的 UTF-8 JSON 檔案。目前輸入處理上限為 16,777,216 個 UTF-16 程式碼單元，輸出上限為 33,554,432 個 UTF-16 程式碼單元，結構索引最多包含 500,000 個 JSON 值。",
        "語法錯誤會儘可能顯示準確的行列位置。大型結構按需展開，每次載入最多 40 個直屬子節點；過大或過於複雜的輸入仍可能超出裝置資源或處理時間。",
        "工具只負責 JSON 語法與結構處理，不執行 JSON Schema 驗證，也不會自動修復錯誤資料。檔案讀取、校驗、格式化及下載均在瀏覽器本機完成，不上傳或持久儲存內容。"
      ],
      "faq": [
        {
          "question": "JSON 格式化和壓縮有什麼區別？",
          "answer": "格式化會增加縮排和換行，讓 JSON 更容易閱讀；壓縮則移除結構之外不必要的空白，產生更緊湊的文字。兩種方式都不會主動修改有效 JSON 的資料內容。"
        },
        {
          "question": "JSON 中的大整數會丟失精度嗎？",
          "answer": "工具的格式化和壓縮流程會保留原始數字字面量，不會先把 JSON 轉換成 JavaScript 數字再重新輸出。因此可以保留超大整數、指數形式、負零及小數的原始寫法。"
        },
        {
          "question": "JSON 語法錯誤如何定位？",
          "answer": "輸入 JSON 後會自動校驗。發現錯誤時，工具會顯示相應的診斷資訊；對於能夠準確定位的問題，可以按一下行列位置，讓編輯器前往到錯誤附近。"
        },
        {
          "question": "輸入的 JSON 會上傳到伺服器嗎？",
          "answer": "不會。JSON 的讀取、編輯、校驗、格式化、結構瀏覽和檔案產生均在目前瀏覽器中完成。Tool4Furry 不會接收或持久儲存使用者輸入的 JSON。"
        }
      ]
    },
    "ja": {
      "title": "オンライン JSON 整形ツール - 検証・圧縮・ツリー表示 | Tool4Furry",
      "description": "JSON をブラウザー内で整形、圧縮、検証します。構文エラーの行と列を確認し、折りたたみ可能なツリーを閲覧できます。数値リテラル、キー順、重複キーを保持します。",
      "h1": "JSON 整形",
      "intro": "JSON を貼り付けるかファイルを読み込み、構文の確認、整形、圧縮を行います。データ構造はツリーで確認できます。",
      "steps": [
        "**追加 JSON** ペーストまたはタイプJSONをエディタに貼り付け、. jsonファイルをインポートするか、組み込み例で起動します。",
        "**構文をチェックする** バリデーションは自動的に実行されます。エラーを確認し、報告された場所を使用して影響を受けるテキストに移動します。",
        "**整形または構造を確認する** 整形または圧縮を選びます。詳細モードにはインデントの設定と参照専用の JSON ツリーがあります。",
        "**コピーまたはダウンロード** JSON が有効なら、完全な結果をコピーするか、または . json ファイルとしてダウンロードしてください。"
      ],
      "limitations": [
        "オブジェクト、配列、文字列、数値、ブールアンス、nullを含む標準JSONの検証、フォーマットおよび縮小をサポートします。コメント、commasとJSON5の構文を追跡することはサポートされません。",
        "整形では元の数値表記、有効な文字列エスケープ、プロパティの順序、重複したキーを保持します。JavaScript の数値型に変換して大きな数を丸めることはありません。",
        "デフォルトで2つのスペースのインデントを持つクイックモードフォーマット。アドバンストモードは2つまたは4つのスペースと読み取り専用の構造ツリーをサポートしています。ツリーノードは直接編集することはできません。",
        "UTF-8 JSON ファイルインポートは、32 MiB に限定されています。 処理は、最大 16,777,216 UTF-16 入力のコード単位、33,554,432 出力と 500,000 インデックス化 JSON 値。",
        "Syntax のエラーには、正確な位置が利用可能な場合、行と列情報が含まれます。大きな構造は、1ページあたりの直接子ノード40に読み込まれます。複雑な入力は、デバイスリソースや処理時間を超過する可能性があります。",
        "ツールはJSONの構文と構造を検証します。JSONスキーマではなく、自動的に無効なデータを修復しません。ファイルはアップロードや永続的なストレージなしでブラウザでローカルに処理されます。"
      ],
      "faq": [
        {
          "question": "フォーマットとミニファイJSONの違いは何ですか?",
          "answer": "フォーマットは、インデントとラインブレイクを追加して作成します JSON 読みやすくなります。 最小化は、不要な構造の空白を削除して、よりコンパクトな結果を生み出します。 意図的に動作が変更される JSON データ。"
        },
        {
          "question": "大きいJSONの数字は精密を失うか?",
          "answer": "フォーマッタは、元の数値トークンを JavaScript 番号に変換し、再びシリアライズする代わりに保存します。これにより、大規模な整数、指数関数、負ゼロ、小数値の元のスペルが保持されます。"
        },
        {
          "question": "どのように私は見つけることができます JSON 構文エラー?",
          "answer": "検証は編集と同時に自動的に実行されます。 エラーが検出されると、ツールは診断メッセージを表示し、利用可能な場合、行と列の場所を選択して、問題にナビゲートできます。"
        },
        {
          "question": "私の JSON サーバにアップロードされますか?",
          "answer": "いいえ。 インポート、編集、検証、書式作成、探索および生成JSON ファイルは、ブラウザにローカルで行われます。 Tool4Furry あなたのJSONを受け取るか、永続的に保存しません。"
        }
      ]
    },
    "ko": {
      "title": "온라인 JSON 정렬·압축·검증 | Tool4Furry",
      "description": "숫자 리터럴, 키 순서와 중복 키를 유지하며 JSON을 정렬하거나 압축합니다. 구문 오류의 줄과 열을 확인하고 접을 수 있는 트리에서 구조를 살펴보세요.",
      "h1": "JSON 포매터",
      "intro": "JSON을 붙여 넣거나 가져오면 구문을 검사할 수 있습니다. 보기 좋게 정렬하거나 공백을 줄이고 트리에서 데이터 구조를 확인하세요.",
      "steps": [
        "**JSON 추가:** 편집기에 입력하거나 붙여 넣고, .json 파일을 가져오거나 기본 예제를 불러오세요.",
        "**구문 확인:** 구문을 자동으로 검사합니다. 오류가 있다면 표시된 위치를 이용해 해당 텍스트로 이동하세요.",
        "**정렬 또는 구조 확인:** 정렬 또는 압축을 선택하세요. 고급 모드에는 들여쓰기 설정과 읽기 전용 트리가 있습니다.",
        "**복사 또는 다운로드:** 올바른 JSON 결과 전체를 복사하거나 .json 파일로 저장하세요."
      ],
      "limitations": [
        "객체, 배열, 문자열, 숫자, 불리언, null 등 표준 JSON을 검증하고 정리하거나 압축합니다. 주석, 후행 쉼표, JSON5 문법은 지원하지 않습니다.",
        "Formatting는 JavaScript 수치 변환을 통해 큰 숫자를 침묵적으로 돌리기 없이 원래 숫자 리터, 유효한 문자열 탈출, 재산 순서 및 중복 키를 보존합니다.",
        "빠른 모드에서는 공백 두 칸으로 들여씁니다. 고급 모드에서는 공백 두 칸이나 네 칸을 선택하고 읽기 전용 구조 트리를 볼 수 있습니다. 트리 노드는 직접 편집할 수 없습니다.",
        "UTF-8 JSON 파일은 32 MiB까지 가져올 수 있습니다. 입력은 UTF-16 코드 단위 16,777,216개, 출력은 33,554,432개, 색인 가능한 JSON 값은 500,000개로 제한합니다.",
        "정확한 위치를 알 수 있는 구문 오류에는 줄과 열을 표시합니다. 큰 구조는 페이지당 바로 아래 하위 항목 최대 40개를 표시합니다. 복잡한 데이터는 기기 리소스나 처리 시간 한도를 초과할 수 있습니다.",
        "JSON 구문과 구조를 검증합니다. JSON Schema 검증 및 잘못된 데이터의 자동 수정은 지원하지 않습니다. 파일은 브라우저에서 처리하며 업로드하거나 영구 저장하지 않습니다."
      ],
      "faq": [
        {
          "question": "JSON 서식 지정과 압축은 어떻게 다른가요?",
          "answer": "Formatting은 들여쓰기 쉬운 JSON를 만들기 위하여 indentation와 선 틈을 추가합니다. Minifying는 더 조밀한 결과를 생성하기 위하여 불필요한 구조상 whitespace를 제거합니다. 더 적은 가동 의도적으로 유효한 변경 JSON 자료."
        },
        {
          "question": "큰 JSON 숫자의 정밀도가 줄어드나요?",
          "answer": "formatter는 JavaScript 번호로 변환하는 대신 원래 숫자 토큰을 보존하고 다시 일관되게합니다. 이것은 큰 정수, exponents, 부정적인 제로 및 소수 값의 원래 맞춤법을 유지합니다."
        },
        {
          "question": "JSON 구문 오류 위치를 어떻게 찾나요?",
          "answer": "검증은 자동으로 편집됩니다. 오류가 감지되면 도구는 진단 메시지를 표시하고 사용할 때, 라인 및 열 위치가 문제가 탐색 할 수 있습니다."
        },
        {
          "question": "입력한 JSON이 서버로 업로드되나요?",
          "answer": "아니요. 가져오기, 편집, 검증, 서식 지정, 구조 보기와 JSON 파일 생성은 브라우저에서 합니다. Tool4Furry는 JSON을 받거나 영구 저장하지 않습니다."
        }
      ]
    },
    "es": {
      "title": "Formateador de JSON en línea – Formatear, validar y minificar JSON | Tool4Furry",
      "description": "Edita JSON, revisa errores y explora su estructura en un árbol desplegable.",
      "h1": "Formateador de JSON",
      "intro": "Pegar o importar JSON para validar su sintaxis, formato o minificar el contenido, y explorar su estructura en un árbol legible.",
      "steps": [
        "**Add JSON** Pegar o escribir JSON en el editor, importar un archivo.json, o comenzar con el ejemplo incorporado.",
        "**Sintaxis de verificación** La validación se ejecuta automáticamente. Revise cualquier error y utilice la ubicación reportada para navegar al texto afectado.",
        "**Formato o exploración** Elija Formato o Minificar. El modo avanzado también proporciona ajustes de indentación y un árbol de sólo lectura JSON.",
        "**Copiar o descargar** Una vez que el JSON sea válido, copie el resultado completo o descarguelo como un archivo.json."
      ],
      "limitations": [
        "Soporta validación, formato y minificación de estándar JSON, incluyendo objetos, arrays, cadenas, números, booleanos y null. Comentarios, comas de trailing y sintaxis JSON5 no son compatibles.",
        "Formato preserva literales numéricos originales, escapes válidos de cadena, orden de propiedad y llaves duplicadas sin redondear silenciosamente grandes números a través de conversión numérica JavaScript.",
        "Formatos de modo rápido con indentación de dos espacios por defecto. El modo avanzado admite dos o cuatro espacios y un árbol estructural de sólo lectura. Los nodos de árbol no pueden ser editados directamente.",
        "UTF-8 JSON las importaciones de archivos se limitan a 32 MiB. Procesamiento soporta hasta 16,777,216 UTF-16 unidades de código de entrada, 33,554,432 unidades de código de salida y 500,000 indexado JSON valores.",
        "Los errores de sintaxis incluyen información de línea y columna cuando hay una ubicación precisa. Grandes estructuras cargan hasta 40 nodos directos de niños por página. Las entradas complejas todavía pueden exceder los recursos del dispositivo o el tiempo de procesamiento.",
        "La herramienta valida JSON sintaxis y estructura, no JSON Schema, y no repara automáticamente los datos inválidos. Los archivos se procesan localmente en su navegador sin cargas ni almacenamiento persistente."
      ],
      "faq": [
        {
          "question": "¿Cuál es la diferencia entre formatear y minificar JSON?",
          "answer": "El formato añade indentación y rupturas de línea para hacer JSON más fácil de leer. La minería elimina el espacio estructural innecesario para producir un resultado más compacto. Ni la operación cambia intencionalmente datos válidos JSON."
        },
        {
          "question": "¿Los números grandes JSON perderán precisión?",
          "answer": "El formatter conserva las fichas numéricas originales en lugar de convertirlas en números JavaScript y serializarlas de nuevo. Esto conserva la ortografía original de grandes enteros, exponentes, valores negativos cero y decimales."
        },
        {
          "question": "¿Cómo puedo encontrar JSON errores de sintaxis?",
          "answer": "La validación se ejecuta automáticamente a medida que se edita. Cuando se detecta un error, la herramienta muestra un mensaje de diagnóstico y, cuando está disponible, una línea y ubicación de columna que puede seleccionar para navegar al problema."
        },
        {
          "question": "¿Mi JSON está subido a un servidor?",
          "answer": "No. Importar, editar, validar, formatear, explorar y generar JSON archivos todos ocurren localmente en su navegador. Tool4Furry no recibe o almacena constantemente su JSON."
        }
      ]
    },
    "pt-BR": {
      "title": "Formatar, validar e minificar JSON online | Tool4Furry",
      "description": "Formate, minifique e valide JSON no navegador. Localize erros por linha e coluna e navegue pela árvore sem alterar números literais, ordem ou chaves duplicadas.",
      "h1": "Formatador de JSON",
      "intro": "Cole ou importe JSON para validar a sintaxe, formatar ou minificar o conteúdo e navegar pela estrutura em uma árvore.",
      "steps": [
        "**Adicionar JSON** Passe ou digite JSON no editor, importa um arquivo.json ou comece com o exemplo incorporado.",
        "**Verifique a sintaxe** A validação é executada automaticamente. Verifique quaisquer erros e use o local relatado para navegar para o texto afetado.",
        "**Formatar ou explorar** Escolha Format ou Minify. O modo avançado também fornece configurações de inserção e uma árvore JSON somente para leitura.",
        "**Copiar ou baixar** Uma vez que o JSON seja válido, copie o resultado completo ou baixe-o como um arquivo.json."
      ],
      "limitations": [
        "Suporta validação, formatação e minificação de JSON padrão, incluindo objetos, matrizes, cadeias, números, booleanos e null. Comentários, vírgulas traseiras e sintaxe JSON5 não são suportados.",
        "A formatação preserva os literais numéricos originais, escapes de cadeia válidas, ordem de propriedade e chaves duplicadas sem arredondar silenciosamente grandes números através da conversão numérica JavaScript.",
        "O modo rápido usa recuo de dois espaços por padrão. O modo avançado oferece recuo de dois ou quatro espaços e uma árvore de estrutura somente para leitura. Os nós da árvore não podem ser editados diretamente.",
        "As importações de arquivos UTF-8 JSON são limitadas a 32 MiB. O processamento suporta até 16.777.216 unidades de código UTF-16 de entrada, 33.554.432 unidades de código de saída e 500.000 valores JSON indexados.",
        "Os erros de sintaxe incluem informações de linha e coluna quando um local preciso está disponível. Grandes estruturas carregam até 40 nós menores diretos por página. As entradas complexas ainda podem exceder os recursos do dispositivo ou o tempo de processamento.",
        "A ferramenta valida a sintaxe e a estrutura do JSON, não o JSON Schema, e não repara automaticamente dados inválidos. Os arquivos são processados localmente no seu navegador sem uploads ou armazenamento persistente."
      ],
      "faq": [
        {
          "question": "Qual é a diferença entre formatar e minimizar o JSON?",
          "answer": "A formatação adiciona incisões e interrupções de linha para facilitar a leitura do JSON. A minificação remove o espaço branco estrutural desnecessário para produzir um resultado mais compacto. Nenhuma operação altera intencionalmente os dados JSON válidos."
        },
        {
          "question": "Os grandes números JSON perderão a precisão?",
          "answer": "O formatador mantém os tokens numéricos originais, sem convertê-los em números JavaScript nem serializá-los novamente. Assim, preserva a grafia original de inteiros grandes, expoentes, zero negativo e valores decimais."
        },
        {
          "question": "Como posso encontrar erros de sintaxe JSON?",
          "answer": "A validação é executada automaticamente ao editar. Quando um erro é detectado, a ferramenta exibe uma mensagem de diagnóstico e, quando disponível, um local de linha e coluna que você pode selecionar para navegar para o problema."
        },
        {
          "question": "O meu JSON está carregado para um servidor?",
          "answer": "Não. Importação, edição, validação, formatação, exploração e geração de arquivos JSON todos acontecem localmente no seu navegador. Tool4Furry não recebe ou armazena persistentemente seu JSON."
        }
      ]
    },
    "de": {
      "title": "JSON online formatieren, minifizieren und validieren | Tool4Furry",
      "description": "Formatiere, minifiziere und validiere JSON im Browser. Finde Syntaxfehler mit Zeilen- und Spaltenangabe und erkunde die Struktur in der Baumansicht. Zahlenliterale, Reihenfolge und doppelte Schlüssel bleiben erhalten.",
      "h1": "JSON-Formatierer",
      "intro": "Füge JSON ein oder importiere eine Datei. Prüfe die Syntax, formatiere oder minifiziere den Inhalt und erkunde ihn in der Baumansicht.",
      "steps": [
        "**JSON hinzufügen** Gib JSON ein, füge es ein, importiere eine .json-Datei oder starte mit dem integrierten Beispiel.",
        "**Syntax prüfen** Die Prüfung läuft automatisch. Mit der gemeldeten Position gelangst du zum betroffenen Text.",
        "**Formatieren oder erkunden** Wähle „Formatieren“ oder „Minifizieren“. Der erweiterte Modus bietet Einstellungen zur Einrückung und einen schreibgeschützten Strukturbaum.",
        "**Kopieren oder herunterladen** Sobald das JSON gültig ist, kopiere das vollständige Ergebnis oder speichere es als .json-Datei."
      ],
      "limitations": [
        "Prüft, formatiert und minifiziert JSON mit Objekten, Arrays, Zeichenfolgen, Zahlen, booleschen Werten und null. Kommentare, abschließende Kommas und JSON5-Syntax werden nicht unterstützt.",
        "Zahlenliterale, gültige Escape-Sequenzen, Eigenschaftsreihenfolge und doppelte Schlüssel bleiben erhalten. Große Zahlen werden bei der Verarbeitung nicht in JavaScript-Zahlen umgewandelt und gerundet.",
        "Im Schnellmodus wird mit zwei Leerzeichen eingerückt. Der erweiterte Modus bietet zwei oder vier Leerzeichen und einen schreibgeschützten Strukturbaum. Knoten lassen sich nicht direkt bearbeiten.",
        "UTF-8-JSON-Dateien dürfen bis zu 32 MiB groß sein. Die Verarbeitung unterstützt bis zu 16.777.216 UTF-16-Codeeinheiten Eingabe, 33.554.432 Codeeinheiten Ausgabe und 500.000 indizierte JSON-Werte.",
        "Syntaxfehler enthalten Zeilen- und Spaltenangaben, wenn sich die Position genau bestimmen lässt. Eine Seite zeigt bis zu 40 direkte Kindknoten. Komplexe Inhalte können Ressourcen oder Zeitlimits überschreiten.",
        "Das Tool prüft JSON-Syntax und -Struktur. JSON Schema wird nicht geprüft. Fehlerhafte Daten werden nicht automatisch repariert. Dateien bleiben ohne Upload oder dauerhafte Speicherung im Browser."
      ],
      "faq": [
        {
          "question": "Worin unterscheiden sich Formatieren und Minifizieren?",
          "answer": "Formatieren ergänzt Einrückungen und Zeilenumbrüche. Minifizieren entfernt überflüssigen Leerraum für eine kompakte Ausgabe. Gültige JSON-Daten bleiben dabei erhalten."
        },
        {
          "question": "Verlieren große JSON-Zahlen an Genauigkeit?",
          "answer": "Zahlenliterale werden in ihrer ursprünglichen Schreibweise erhalten und nicht als JavaScript-Zahlen erneut serialisiert. Das gilt etwa für große Ganzzahlen, Exponenten, negative Null und Dezimalzahlen."
        },
        {
          "question": "Wie finde ich JSON-Syntaxfehler?",
          "answer": "Beim Bearbeiten prüft das Tool die Syntax automatisch. Gibt es einen Fehler, erscheint eine Meldung. Sind Zeile und Spalte bekannt, kannst du direkt zur betroffenen Stelle springen."
        },
        {
          "question": "Wird mein JSON auf einen Server hochgeladen?",
          "answer": "Nein. Import, Bearbeitung, Prüfung, Formatierung, Strukturansicht und Export finden lokal im Browser statt. Tool4Furry erhält und speichert dein JSON nicht dauerhaft."
        }
      ]
    },
    "fr": {
      "title": "Formater, valider et minifier du JSON en ligne | Tool4Furry",
      "description": "Validez des données JSON, rendez-les plus lisibles ou minifiez-les, puis explorez la structure du document dans le navigateur.",
      "h1": "Mise en forme JSON",
      "intro": "Collez ou importez du JSON pour valider sa syntaxe, le mettre en forme ou le minifier, et explorer sa structure dans une arborescence.",
      "steps": [
        "**Ajouter JSON** Collez ou tapez JSON dans l’éditeur, importez un fichier .json ou commencez par l’exemple intégré.",
        "**Vérifiez la syntaxe** La validation est automatique. Examinez les erreurs et utilisez l’emplacement indiqué pour accéder au texte affecté.",
        "**Formatation ou exploration** Choisissez Format ou Minify. Le mode avancé fournit également des paramètres d’indentation et un arbre JSON à lecture seule.",
        "**Copier ou télécharger** Une fois que le JSON est valide, copiez le résultat complet ou téléchargez-le sous forme de fichier .json."
      ],
      "limitations": [
        "Prend en charge la validation, la mise en forme et la minification de JSON standard, y compris les objets, les matrices, les chaînes, les nombres, les booléans et le null. Les commentaires, les virgules arrière et la syntaxe JSON5 ne sont pas pris en charge.",
        "Le formatage préserve les littéraux numériques originaux, les échappatoires de chaîne valides, l’ordre de la propriété et les clés dupliquées sans arrondir silencieusement les grands nombres grâce à la conversion numérique JavaScript.",
        "Format de mode rapide avec indentation de deux espaces par défaut. Le mode avancé prend en charge deux ou quatre espaces et un arbre structural à lecture seule. Les nœuds d’arbres ne peuvent pas être modifiés directement.",
        "Les importations de fichiers UTF-8 JSON sont limitées à 32 MB. Le traitement prend en charge jusqu’à 16 777 216 unités de code UTF-16 d’entrée, 33 554 432 unités de code de sortie et 500 000 valeurs JSON indexées.",
        "Les erreurs de syntaxe comprennent les informations de ligne et de colonne lorsqu’un emplacement précis est disponible. Les grandes structures chargent jusqu’à 40 nœuds enfants directs par page. Les entrées complexes peuvent encore dépasser les ressources du dispositif ou le temps de traitement.",
        "L’outil valide la syntaxe et la structure JSON, pas le schéma JSON, et ne répare pas automatiquement les données invalides. Les fichiers sont traités localement dans votre navigateur sans envoi à un serveur ni stockage permanent."
      ],
      "faq": [
        {
          "question": "Quelle est la différence entre le formatage et la minification de JSON ?",
          "answer": "Le formatage ajoute l’indentation et les ruptures de lignes pour rendre JSON plus facile à lire. La minification élimine l’espace blanc structurel inutile pour produire un résultat plus compact. Aucune opération ne modifie intentionnellement les données JSON valides."
        },
        {
          "question": "Les grands nombres JSON vont-ils perdre leur précision ?",
          "answer": "Le formatteur conserve les jetons numériques originaux au lieu de les convertir en numéros JavaScript et de les sérialiser à nouveau. Cela conserve l’orthographe originale des grands nombres entiers, des exponents, des valeurs zéro négatives et décimales."
        },
        {
          "question": "Comment puis-je trouver des erreurs de syntaxe JSON ?",
          "answer": "La validation s’exécute automatiquement lorsque vous modifiez. Lorsqu’une erreur est détectée, l’outil affiche un message de diagnostic et, lorsqu’il est disponible, un emplacement de ligne et de colonne que vous pouvez sélectionner pour naviguer vers le problème."
        },
        {
          "question": "Mon JSON est-il envoyé à un serveur ?",
          "answer": "Non. L’importation, l’édition, la validation, le formatage, l’exploration et la génération de fichiers JSON se font tous localement dans votre navigateur. Tool4Furry ne reçoit pas ou ne stocke pas constamment votre JSON."
        }
      ]
    }
  },
  "markdown-editor": {
    "zh-Hant": {
      "title": "線上 Markdown 編輯器 - 即時預覽與 HTML 匯出 | Tool4Furry",
      "description": "線上編寫和預覽 Markdown，支援語法上色、格式化工具列、GFM 表格、任務列表、數學公式及同步捲動，可匯入本機文件並匯出 Markdown 或 HTML。",
      "h1": "Markdown 編輯器",
      "intro": "在統一的 Markdown 工作區中編寫文件、即時預覽排版，透過格式化工具列快速編輯內容，並將作品儲存為 Markdown 或 HTML 檔案。",
      "steps": [
        "**編寫或匯入：** 直接輸入 Markdown 內容，或開啟本機 .md、.markdown、.txt 文件。",
        "**編輯內容：** 使用格式化工具列、快捷鍵及查詢替換功能編輯標題、列表、連結、程式碼塊和表格。",
        "**即時預覽：** 在編輯、分欄與預覽模式之間切換，檢視程式碼高亮、數學公式和文件排版。",
        "**儲存文件：** 設定檔名，複製 Markdown 或 HTML 內容，也可以下載相應格式的檔案。"
      ],
      "limitations": [
        "支援常見 Markdown 與 GFM 語法，包括表格、任務列表、刪除線、程式碼塊和 GitHub Alerts。",
        "支援常見程式語言的程式碼高亮及 LaTeX 數學公式，不支援 Mermaid 圖表、任意 HTML 指令碼執行或富文字編輯。",
        "支援 UTF-8 編碼的 .md、.markdown 和 .txt 檔案匯入，以及 Markdown 和 HTML 檔案匯出。Markdown 輸出使用 LF 換行。",
        "長文件可以繼續編輯及匯出 Markdown。超過 160,000 UTF-16 程式碼單元時暫停自動預覽，手動預覽和 HTML 匯出仍受原始碼長度、解析複雜度及 HTML 大小預算限制。",
        "HTML 匯出包含內聯排版樣式和原生 MathML，可離線開啟。遠端圖片以佔位形式保留，數學公式的最終顯示效果取決於瀏覽器支援。",
        "文件處理在瀏覽器本機完成，不上傳或持久儲存文件。遠端圖片預覽預設開啟，瀏覽器會向對應圖片伺服器傳送請求，可透過工具列關閉。"
      ],
      "faq": [
        {
          "question": "支援哪些 Markdown 語法？",
          "answer": "支援常見 Markdown 和 GitHub Flavored Markdown 語法，包括標題、列表、引用、連結、表格、任務列表和程式碼塊，並支援 GitHub Alerts、程式碼高亮及數學公式。"
        },
        {
          "question": "可以將 Markdown 轉換成 HTML 嗎？",
          "answer": "可以。工具支援複製經過安全清洗的 HTML 內容，也可以下載帶有內聯排版樣式的完整 HTML 文件。"
        },
        {
          "question": "為什麼長文件會暫停即時預覽？",
          "answer": "大型 Markdown 文件的解析及 HTML 渲染可能消耗較多資源。工具會在文件超過自動預覽預算時暫停即時更新，仍允許繼續編輯和匯出原始碼，也可以嘗試手動重新整理預覽。"
        },
        {
          "question": "我的 Markdown 文件會上傳或自動儲存嗎？",
          "answer": "不會。文件在目前瀏覽器中處理，不會自動上傳或持久儲存。啟用遠端圖片預覽時，瀏覽器可能向第三方圖片伺服器傳送請求。關閉圖片預覽可避免這些請求。"
        }
      ]
    },
    "ja": {
      "title": "オンライン Markdown エディター - リアルタイムプレビューと HTML 書き出し | Tool4Furry",
      "description": "構文ハイライト、書式設定、GFM の表、数式、スクロール同期を使って Markdown を編集します。ファイルを読み込み、Markdown または HTML に保存できます。",
      "h1": "Markdown エディター",
      "intro": "ひとつの作業画面で Markdown の作成、編集、プレビューを行えます。編集ツールで書式を整え、Markdown または HTML で保存できます。",
      "steps": [
        "**書き込みまたはインポート** エントリーフォーム Markdown ローカル .md を直接または開いたか、または。markdown または .txt ドキュメント。",
        "**コンテンツの編集** フォーマットツール、キーボードショートカット、見出し、リスト、リンク、コードブロック、テーブルの編集に置き換えます。",
        "**ドキュメントのプレビュー** エディタ、分割、プレビューモードを切り替えて、構文の強調、数学の式、ドキュメントのフォーマットを確認します。",
        "**仕事を保存** ファイル名、コピーMarkdownまたはHTMLを設定したり、お好みの形式で文書をダウンロードしたりできます。"
      ],
      "limitations": [
        "テーブル、タスクリスト、ストライクスルー、コードブロック、GitHub アラートを含む一般的なMarkdownとGFMの構文をサポートしています。",
        "一般的なプログラミング言語とLaTeX数学の式を強調する構文をサポートしています。 人魚図、任意のHTMLスクリプトの実行とリッチテキスト編集はサポートされていません。",
        "インポート UTF-8 .md, . markdown および .txt ファイルとエクスポート Markdown または HTML. Markdown 出力は、LF ラインエンディングを使用します。",
        "大きい文書は編集可能であり、として輸出可能です Markdown. 自動下検分は上記を一時停止します 160,000 UTF-16 コードユニット。 マニュアルプレビューとHTMLエクスポートは、ソースの長さ、複雑さとHTMLサイズの予算を解析する可能性があります。",
        "HTMLのダウンロードには、オフライン表示用のインラインタイポグラフィスタイルとネイティブMathMLが含まれています。 リモートイメージはプレースホルダーによって表されます。 数学のレンダリングは、ブラウザのサポートによって異なります。",
        "ドキュメントはアップロードや永続ストレージなしでローカルで処理されます。 リモートイメージプレビューはデフォルトで有効化され、対応するイメージサーバーへのリクエストを作成します。 このオプションはツールバーで無効にすることができます。"
      ],
      "faq": [
        {
          "question": "どの Markdown 構文がサポートされていますか?",
          "answer": "エディタは共通をサポートしています Markdown そして、 GitHub フレーバー Markdown 見出し、リスト、引用符、リンク、テーブル、タスクリスト、コードブロックを含む構文 GitHub アラート、構文の強調と数学の式。"
        },
        {
          "question": "Markdown を HTML に変換できますか?",
          "answer": "はい。 sanitized HTMLをコピーするか、インラインタイポグラフィスタイルで完全なHTML文書をダウンロードすることができます。"
        },
        {
          "question": "なぜ大規模な文書のライブプレビュー一時停止?",
          "answer": "大規模なMarkdown文書をパースし、HTMLをレンダリングすると、重要なリソースが必要となる可能性があります。 ソースの編集とMarkdownのエクスポートが利用できながら、自動プレビューは、その構成された予算の上に一時停止します。 また、プレビューを手動で爽快に試すことができます。"
        },
        {
          "question": "私のMarkdownの文書がアップロードまたは自動的に保存されますか?",
          "answer": "いいえ。 ドキュメントは、自動アップロードまたは永続ストレージなしでブラウザで処理されます。 リモートイメージプレビューを有効にすると、ブラウザはサードパーティのイメージサーバーに問い合わせることができます。 それらの要求を防ぐためのリモート画像を無効にします。"
        }
      ]
    },
    "ko": {
      "title": "온라인 Markdown 편집기 · 실시간 미리보기와 HTML 내보내기 | Tool4Furry",
      "description": "구문 강조, 서식 도구, GFM 표, 수식, 스크롤 동기화 기능을 갖춘 Markdown 편집기입니다. 파일을 가져와 Markdown 또는 HTML로 저장하세요.",
      "h1": "Markdown 편집기",
      "intro": "한 작업 공간에서 Markdown을 작성하고 편집하며 미리 보세요. 편집 도구로 서식을 지정하고 Markdown이나 HTML로 저장할 수 있습니다.",
      "steps": [
        "**작성 또는 가져오기:** Markdown을 입력하거나 기기에 있는 .md, .markdown 또는 .txt 파일을 여세요.",
        "**콘텐츠 편집:** 서식 도구, 단축키와 찾기 및 바꾸기로 제목, 목록, 링크, 코드 블록과 표를 편집하세요.",
        "**문서 미리보기:** 편집, 분할 또는 미리보기 화면을 전환해 구문 강조, 수식과 문서 서식을 확인하세요.",
        "**저장:** 파일 이름을 정하고 Markdown이나 HTML을 복사하거나 원하는 형식으로 저장하세요."
      ],
      "limitations": [
        "일반 지원 Markdown 및 GFM 구문, 테이블 포함, 작업 목록, 파업, 코드 블록 및 GitHub 경고.",
        "일반적인 프로그래밍 언어 및 LaTeX 수학 공식에 대한 문법 강조를 지원합니다. Mermaid 다이어그램, arbitrary HTML 스크립트 실행 및 풍부한 텍스트 편집은 지원되지 않습니다.",
        "UTF-8 .md, .markdown, .txt 파일을 가져오고 Markdown 또는 HTML로 내보낼 수 있습니다. Markdown 출력의 줄바꿈 형식은 LF입니다.",
        "큰 문서도 계속 편집하고 Markdown으로 내보낼 수 있습니다. UTF-16 코드 단위 160,000개를 넘으면 자동 미리보기를 일시 정지합니다. 수동 미리보기와 HTML 내보내기에는 원문 길이, 파싱 복잡도, HTML 크기 한도가 별도로 적용됩니다.",
        "HTML 다운로드에는 오프라인 보기를 위한 인라인 타이포그래피 스타일과 기본 MathML이 포함되어 있습니다. 원격 이미지는 위주에 의해 대표됩니다. Math 렌더링은 브라우저 지원에 달려 있습니다.",
        "문서는 업로드 또는 영구 저장없이 로컬로 처리됩니다. 원격 이미지 미리보기는 기본적으로 활성화되며 해당 이미지 서버에 요청할 수 있습니다. 이 옵션은 도구 모음에서 비활성화 될 수 있습니다."
      ],
      "faq": [
        {
          "question": "어떤 Markdown 문법을 지원하나요?",
          "answer": "이 편집기는 일반 Markdown 및 GitHub 맛 Markdown 구문, 헤드, 목록, 견적, 링크, 테이블, 작업 목록 및 코드 블록을 포함하여, GitHub 경고, 구문 강조 및 수학 공식."
        },
        {
          "question": "Markdown을 HTML로 변환할 수 있나요?",
          "answer": "예. sanitized HTML을 복사하거나 인라인 타이포그래피 스타일로 완전한 HTML 문서를 다운로드 할 수 있습니다."
        },
        {
          "question": "큰 문서에서 실시간 미리보기가 일시 정지하는 이유는 무엇인가요?",
          "answer": "큰 Markdown 문서를 처리하고 HTML을 렌더링할 때는 리소스가 많이 필요할 수 있습니다. 정해진 한도를 초과하면 자동 미리보기는 일시 정지하지만 원문 편집과 Markdown 내보내기는 계속 사용할 수 있습니다. 미리보기를 수동으로 새로 고칠 수도 있습니다."
        },
        {
          "question": "Markdown 문서가 업로드되거나 자동으로 저장되나요?",
          "answer": "문서는 자동 업로드 또는 영구 저장없이 브라우저에서 처리됩니다. 원격 이미지 미리보기가 활성화되면 브라우저는 타사 이미지 서버에 연락 할 수 있습니다. 해당 요청을 방지하기 위해 원격 이미지를 비활성화하십시오."
        }
      ]
    },
    "es": {
      "title": "Editor de Markdown en línea – Vista previa y exportación en el navegador | Tool4Furry",
      "description": "Edita, previsualiza y guarda documentos Markdown en un mismo espacio.",
      "h1": "Editor de Markdown",
      "intro": "Escribir, editar y previsualizar documentos en un espacio de trabajo unificado Markdown. Formato de su contenido con herramientas de edición y guardar su trabajo como Markdown o HTML.",
      "steps": [
        "**Escribe o importa** Ingrese Markdown directamente o abra un documento local.md,.markdown o.txt.",
        "**Edita tu contenido** Utiliza herramientas de formato, atajos de teclado y encuentra y reemplaza a los encabezados, listas, enlaces, bloques de código y tablas de edición.",
        "**Previsualice su documento** Interruptor entre los modos de editor, división y vista previa para revisar el resaltado de sintaxis, fórmulas matemáticas y formato de documento.",
        "**Guarda tu trabajo** Establecer un nombre de archivo, copiar Markdown o HTML, o descargar el documento en su formato preferido."
      ],
      "limitations": [
        "Soporta la sintaxis común Markdown y GFM, incluyendo tablas, listas de tareas, strikethrough, bloques de código y GitHub Alertas.",
        "Soporta la sintaxis para lenguajes comunes de programación y fórmulas de matemáticas LaTeX. Los diagramas de sirena, ejecución arbitraria del script HTML y edición de texto rico no son compatibles.",
        "Importaciones UTF-8.md,.markdown y.txt archivos y exportaciones Markdown o HTML. Markdown salida utiliza finales de línea LF.",
        "Los documentos grandes siguen editables y exportables como Markdown. Pausas de vista previa automática por encima 160,000 UTF-16 unidades de código. La vista previa manual y la exportación HTML permanecen sujetas a la longitud de la fuente, analizando la complejidad y los presupuestos del tamaño HTML.",
        "Las descargas HTML contienen estilos de tipografía en línea y MathML nativo para la visualización offline. Las imágenes remotas están representadas por los marcadores de posición.",
        "Los documentos se procesan localmente sin cargas o almacenamiento persistente. Las previsiones de imagen remota están habilitadas por defecto y hacen solicitudes a los servidores de imagen correspondientes. Esta opción puede ser deshabilitada en la barra de herramientas."
      ],
      "faq": [
        {
          "question": "¿Cuál Markdown sintaxis es soportada?",
          "answer": "El editor soporta la sintaxis común Markdown y GitHub Flavored Markdown, incluyendo encabezados, listas, citas, enlaces, tablas, listas de tareas y bloques de código, junto con GitHub Alertas, sintaxis de fórmulas de resaltado y matemáticas."
        },
        {
          "question": "¿Puedo convertir Markdown a HTML?",
          "answer": "Sí. Puede copiar HTML sanitario o descargar un documento HTML completo con estilos de tipografía en línea."
        },
        {
          "question": "¿Por qué vive la pausa de vista previa para documentos grandes?",
          "answer": "Parsing documentos grandes Markdown y renderizar su HTML pueden requerir recursos significativos. La vista previa automática se detiene por encima de su presupuesto configurado, mientras que la edición de fuentes y la exportación Markdown permanecen disponibles. También puede intentar refrescar la vista previa manualmente."
        },
        {
          "question": "¿Son mis documentos Markdown cargados o guardados automáticamente?",
          "answer": "No. Los documentos se procesan en su navegador sin cargas automáticas o almacenamiento persistente. Cuando se activan las previsiones de imagen remota, su navegador puede ponerse en contacto con servidores de imagen de terceros."
        }
      ]
    },
    "pt-BR": {
      "title": "Editor Markdown online com prévia e exportação HTML | Tool4Furry",
      "description": "Escreva Markdown com prévia, destaque de sintaxe, ferramentas de formatação, tabelas GFM, fórmulas e rolagem sincronizada. Exporte Markdown ou HTML.",
      "h1": "Editor Markdown",
      "intro": "Escreva, edite e visualize documentos Markdown em uma só área de trabalho. Use os controles de formatação e salve seu trabalho em Markdown ou HTML.",
      "steps": [
        "**Escrever ou importar** Digite Markdown diretamente ou abra um documento local.md,.markdown ou.txt.",
        "**Editar o seu conteúdo** Use ferramentas de formatação, atalhos de teclado e encontrar e substituir para editar cabeçalhos, listas, links, blocos de código e tabelas.",
        "**Visualizar o documento** Troque entre os modos editor, split e preview para revisar a sublinhação de sintaxe, fórmulas matemáticas e formatamento de documento.",
        "**Salva o teu trabalho.** Configure um nome de arquivo, copie o Markdown ou o HTML, ou baixe o documento no formato preferido."
      ],
      "limitations": [
        "Suporta a sintaxe comum de Markdown e GFM, incluindo tabelas, listas de tarefas, greve, blocos de código e alertas GitHub.",
        "Suporta destaque de sintaxe para linguagens de programação comuns e fórmulas matemáticas LaTeX. Diagramas de sereia, execução arbitrária de script HTML e edição de texto rico não são suportados.",
        "Importa arquivos .md, .markdown e .txt em UTF-8 e exporta em Markdown ou HTML. O Markdown exportado usa quebras de linha LF.",
        "Documentos grandes continuam editáveis e podem ser exportados como Markdown. A prévia automática pausa acima de 160.000 unidades de código UTF-16. A prévia manual e a exportação HTML continuam sujeitas a limites de tamanho do texto de origem, complexidade da análise e tamanho do HTML.",
        "Os downloads de HTML contêm estilos de tipografia inline e MathML nativo para visualização offline. Imagens remotas são representadas por placeholders.",
        "Os documentos são processados localmente sem carregamentos ou armazenamento persistente. Previsões remotas de imagens são habilitadas por padrão e fazem solicitações aos servidores de imagens correspondentes. Esta opção pode ser desativada na barra de ferramentas."
      ],
      "faq": [
        {
          "question": "Qual sintaxe de Markdown é suportada?",
          "answer": "O editor suporta a sintaxe comum Markdown e GitHub Flavored Markdown, incluindo cabeçalhos, listas, citações, links, tabelas, listas de tarefas e blocos de código, juntamente com Alertas GitHub, destaque de sintaxe e fórmulas matemáticas."
        },
        {
          "question": "Posso converter o Markdown para HTML?",
          "answer": "Sim. Você pode copiar HTML desinfectado ou baixar um documento completo com estilos de tipografia."
        },
        {
          "question": "Porque é que a prévia ao vivo faz pausa para documentos grandes?",
          "answer": "Analisar documentos Markdown grandes e renderizar o HTML pode exigir muitos recursos. A prévia automática pausa acima do limite configurado. Você ainda pode editar o código-fonte, exportar como Markdown ou atualizar a prévia manualmente."
        },
        {
          "question": "Os meus documentos do Markdown são carregados ou guardados automaticamente?",
          "answer": "Não. Os documentos são processados no seu navegador sem carregamentos automáticos ou armazenamento persistente. Quando as prévias remotas de imagens são habilitadas, o seu navegador pode entrar em contato com servidores de imagens de terceiros. Desativar imagens remotas para evitar esses pedidos."
        }
      ]
    },
    "de": {
      "title": "Markdown-Editor online – Live-Vorschau und HTML-Export | Tool4Furry",
      "description": "Schreibe Markdown mit Live-Vorschau, Syntaxhervorhebung, GFM-Tabellen, Formeln und synchronem Scrollen. Importiere Dateien und exportiere Markdown oder HTML.",
      "h1": "Markdown-Editor",
      "intro": "Schreibe, bearbeite und prüfe Markdown in einem Arbeitsbereich. Nutze Formatierungswerkzeuge und speichere dein Dokument als Markdown oder HTML.",
      "steps": [
        "**Schreiben oder importieren** Gib Markdown ein oder öffne eine lokale .md-, .markdown- oder .txt-Datei.",
        "**Inhalt bearbeiten** Nutze Formatierungswerkzeuge, Tastenkürzel oder Suche und Ersetzung für Überschriften, Listen, Links, Codeblöcke und Tabellen.",
        "**Vorschau prüfen** Wechsle zwischen Editor, geteilter Ansicht und Vorschau, um Syntaxhervorhebung, Formeln und Formatierung zu prüfen.",
        "**Dokument speichern** Lege einen Dateinamen fest, kopiere Markdown oder HTML oder lade eines der Formate herunter."
      ],
      "limitations": [
        "Unterstützt gängiges Markdown und GFM mit Tabellen, Aufgabenlisten, Durchstreichungen, Codeblöcken und GitHub Alerts.",
        "Unterstützt Syntaxhervorhebung für gängige Programmiersprachen und LaTeX-Formeln. Mermaid-Diagramme, beliebige HTML-Skripte und Rich-Text-Bearbeitung werden nicht unterstützt.",
        "Importiert UTF-8-Dateien mit .md, .markdown und .txt. Exportiert Markdown oder HTML. Markdown verwendet LF-Zeilenenden.",
        "Große Dokumente bleiben bearbeitbar und als Markdown exportierbar. Über 160.000 UTF-16-Codeeinheiten pausiert die automatische Vorschau. Manuelle Vorschau und HTML-Export unterliegen weiter den Grenzen für Quelllänge, Komplexität und HTML-Größe.",
        "HTML-Dateien enthalten eingebettete Typografiestile und natives MathML für die Offline-Ansicht. Externe Bilder erscheinen als Platzhalter. Die Darstellung von Formeln hängt vom Browser ab.",
        "Dokumente werden lokal verarbeitet, weder hochgeladen noch dauerhaft gespeichert. Die Vorschau externer Bilder ist standardmäßig aktiv und sendet Anfragen an die betreffenden Bildserver. Sie lässt sich in der Werkzeugleiste abschalten."
      ],
      "faq": [
        {
          "question": "Welche Markdown-Syntax wird unterstützt?",
          "answer": "Gängiges Markdown und GitHub Flavored Markdown mit Überschriften, Listen, Zitaten, Links, Tabellen, Aufgabenlisten und Codeblöcken. Hinzu kommen GitHub Alerts, Syntaxhervorhebung und mathematische Formeln."
        },
        {
          "question": "Kann ich Markdown in HTML umwandeln?",
          "answer": "Ja. Kopiere bereinigtes HTML oder lade ein vollständiges HTML-Dokument mit eingebetteten Typografiestilen herunter."
        },
        {
          "question": "Warum pausiert die Live-Vorschau bei großen Dokumenten?",
          "answer": "Das Lesen großer Markdown-Dokumente und die HTML-Darstellung können viele Ressourcen beanspruchen. Oberhalb des Limits pausiert die automatische Vorschau. Du kannst den Quelltext bearbeiten, Markdown exportieren und die Vorschau von Hand aktualisieren."
        },
        {
          "question": "Werden meine Dokumente hochgeladen oder automatisch gespeichert?",
          "answer": "Nein. Die Verarbeitung läuft lokal ohne automatischen Upload oder dauerhafte Speicherung. Wenn externe Bildvorschauen aktiv sind, kann dein Browser die Server der jeweiligen Anbieter kontaktieren. Deaktiviere externe Bilder, um diese Anfragen zu verhindern."
        }
      ]
    },
    "fr": {
      "title": "Éditer du Markdown en ligne avec aperçu et export HTML | Tool4Furry",
      "description": "Rédigez du Markdown, vérifiez le rendu en direct et exportez le résultat au format HTML.",
      "h1": "Éditeur Markdown",
      "intro": "Rédigez, modifiez et prévisualisez vos documents dans un même espace Markdown. Mettez le contenu en forme et enregistrez-le en Markdown ou en HTML.",
      "steps": [
        "**Écrire ou importer** Entrez directement Markdown ou ouvrez un document local .md, .markdown ou .txt.",
        "**Modifiez votre contenu** Utilisez des outils de formatage, des raccourcis de clavier et trouvez et remplacez pour modifier les en-têtes, les listes, les liens, les blocs de code et les tables.",
        "**Prévisualisez votre document** Passez entre les modes d’édition, de division et d’aperçu pour revoir la mise en évidence de la syntaxe, les formules mathématiques et la mise en forme du document.",
        "**Gardez votre travail.** Définir un nom de fichier, copier Markdown ou HTML, ou télécharger le document dans le format que vous préférez."
      ],
      "limitations": [
        "Prend en charge la syntaxe commune Markdown et GFM, y compris les tables, les listes de tâches, la mise à jour, les blocs de code et les alertes GitHub.",
        "Prend en charge la mise en évidence de la syntaxe pour les langages de programmation courants et les formules mathématiques LaTeX. Les diagrammes de sirènes, l’exécution arbitraire de scripts HTML et l’édition de texte riche ne sont pas pris en charge.",
        "Importe les fichiers UTF-8 .md, .markdown et .txt et exporte Markdown ou HTML. La sortie de marquage utilise des extrémités de lignes LF.",
        "Les grands documents restent éditables et exportables comme Markdown. Des pauses d’aperçu automatiques au-dessus de 160 000 unités de code UTF-16. L’aperçu manuel et l’exportation HTML restent sujets à la longueur de la source, à la complexité de l’analyse et aux budgets de taille HTML.",
        "Les téléchargements HTML contiennent des styles de typographie en ligne et MathML natif pour la visualisation hors ligne. Les images à distance sont représentées par des placeholders. Le rendu mathématique dépend du support du navigateur.",
        "Les documents sont traités localement sans envoi à un serveur ni stockage permanent. Les prévisualisations à distance d’images sont activées par défaut et font des requêtes aux serveurs d’images correspondants. Cette option peut être désactivée dans la barre d’outils."
      ],
      "faq": [
        {
          "question": "Quelle syntaxe Markdown est prise en charge ?",
          "answer": "L’éditeur prend en charge la syntaxe commune Markdown et GitHub Flavored Markdown, y compris les en-têtes, les listes, les citations, les liens, les tables, les listes de tâches et les blocs de code, ainsi que les alertes GitHub, la mise en évidence de la syntaxe et les formules mathématiques."
        },
        {
          "question": "Je peux convertir Markdown en HTML ?",
          "answer": "- Oui, c’est vrai. Vous pouvez copier HTML désinfecté ou télécharger un document HTML complet avec des styles de typographie en ligne."
        },
        {
          "question": "Pourquoi l’aperçu en direct s’arrête-t-il pour les grands documents ?",
          "answer": "L’analyse de grands documents Markdown et le rendu de leur HTML peuvent nécessiter des ressources importantes. L’aperçu automatique s’arrête au-dessus de son budget configuré, tandis que l’édition source et l’exportation Markdown restent disponibles. Vous pouvez également essayer de rafraîchir l’aperçu manuellement."
        },
        {
          "question": "Mes documents Markdown sont-ils envoyés à un serveur ou sauvegardés automatiquement ?",
          "answer": "Les documents sont traités dans votre navigateur sans envoi automatique à un serveur ni stockage permanent. Lorsque les prévisualisations d’images à distance sont activées, votre navigateur peut contacter les serveurs d’images tiers. Désactivez les images à distance pour empêcher ces demandes."
        }
      ]
    }
  },
  "palette-extractor": {
    "zh-Hant": {
      "title": "線上圖片取色工具 - 擷取配色並製作分享圖片 | Tool4Furry",
      "description": "從圖片中自動提取配色，手動取色、編輯色卡、複製 HEX 和 RGB，下載調色盤或產生圖片與色帶組合的 PNG 分享圖。全部在瀏覽器本機完成。",
      "h1": "圖片取色與調色盤",
      "intro": "從作品中發現配色，調整每一種顏色，再把圖片與色帶一起儲存下來。",
      "steps": [
        "**新增圖片：** 選擇或拖入一張圖片，工具會自動提取其中的主要顏色。",
        "**提取配色：** 選擇均衡、鮮明、明亮等提色傾向，設定 3–10 個目標顏色。",
        "**調整色卡：** 在圖片上取色，或透過顏色選擇器、HEX 輸入修改顏色。還可以新增、刪除、調整順序和複製色值。",
        "**下載與分享：** 下載基礎色卡，或將作品與色帶組合成分享圖。選擇排列方向、輸出比例和展示顏色數，最後下載 PNG。"
      ],
      "limitations": [
        "支援 PNG、JPEG、WebP 和部分靜態 AVIF 圖片。一次處理一張，暫不支援動畫及部分特殊圖片格式。",
        "檔案大小和解析度存在裝置相關的處理限制，具體可在工具內檢視。",
        "完全透明的圖片無法提取顏色。自動提取會忽略透明區域，並儘量減少相近顏色的重複。提取結果適合創作參考，不保證專業級色彩精度。",
        "所有處理均在瀏覽器本機完成，編輯內容不會持久儲存。分享圖用於展示作品配色，不代替原始圖片；固定輸出比例可能裁切部分畫面。"
      ],
      "faq": [
        {
          "question": "圖片會上傳到伺服器嗎？",
          "answer": "不會。圖片讀取、顏色提取、編輯和分享圖產生都在目前瀏覽器中完成，無需上傳。"
        },
        {
          "question": "為什麼提取出的顏色少於設定的數量？",
          "answer": "如果圖片中可區分的顏色較少，工具不會為了湊數新增大量相似色。你可以手動增加顏色，最終調色盤支援 1–10 色。"
        },
        {
          "question": "可以自己選擇或修改顏色嗎？",
          "answer": "可以。你可以在圖片上拖曳取色標記，直接選取需要的顏色，也可以透過顏色選擇器或 HEX 輸入修改色卡。"
        },
        {
          "question": "重新提取會覆蓋我調整過的顏色嗎？",
          "answer": "會。重新提取會產生新的調色盤。如果已經手動修改過顏色，工具會先詢問是否覆蓋。取消操作即可保留現有配色。"
        },
        {
          "question": "製作分享圖會裁切原圖嗎？",
          "answer": "選擇「原圖比例」時，在支援的尺寸範圍內會完整保留作品畫面。選擇固定比例時，部分畫面可能被裁切，你可以在預覽中移動或縮放圖片調整構圖。分享圖會將圖片與色帶組合後匯出為 PNG。"
        }
      ],
      "headings": {
        "steps": "使用步驟",
        "limitations": "支援格式與限制",
        "faq": "常見問題"
      }
    },
    "ja": {
      "title": "画像から色を抽出 - カラーパレットと配色画像を作成 | Tool4Furry",
      "description": "画像から色を抽出し、色見本を選択・編集できます。HEX や RGB をコピーしたり、作品画像付きのパレットカードを PNG で作成したりできます。",
      "h1": "画像からカラーパレットを作成",
      "intro": "作品から色を見つけ、パレットを調整します。元の画像と配色を組み合わせた、共有用のカードを作成できます。",
      "headings": {
        "steps": "使い方",
        "limitations": "対応形式と制限",
        "faq": "よくある質問"
      },
      "steps": [
        "**画像を追加** 選択するか、またはイメージでドラッグします。このツールは、その主な色を自動的に抽出します。",
        "**パレットを抽出する** バランス、カラフル、または明るいなどの色方向を選択し、3 - 10 ターゲット色を選択します。",
        "**色を絞り込む** 画像から直接色を選択し、カラーピッカーを使用して、またはHEX値を入力します。必要に応じてスウォッチを追加、削除、またはコピーします。",
        "**パレットをダウンロード** シンプルなパレットカードを保存したり、アートワークをカラーストリップと組み合わせることもできます。レイアウト、出力比、色数を選択し、PNGをダウンロードします。"
      ],
      "limitations": [
        "サポートPNG、JPEG、WebP、および選択された静的AVIF画像。 1つの画像を一度に。 アニメーションといくつかの特殊な画像フォーマットはサポートされていません。",
        "ファイルサイズと解像度の制限はデバイスによって異なります。該当する制限のツールを確認してください。",
        "全画素が透明な画像は解析できません。透明部分は集計せず、近い色はまとめることがあります。抽出色はデザインの参考に使えます。厳密な色合わせには向きません。",
        "すべての処理は、永続ストレージなしで、ブラウザにローカルで行われます。 共有カードは、元のイメージを置き換えない、アートワークとパレットを提示するために意図されています。 固定出力比は、アートワークの部分をクロップすることができます。"
      ],
      "faq": [
        {
          "question": "サーバにアップロードした画像はありますか?",
          "answer": "いいえ。あなたのイメージは、それらをアップロードすることなく、ブラウザで直接読み、分析、編集およびレンダリングされます。"
        },
        {
          "question": "どうしても色数が少ないの?",
          "answer": "画像がいくつかの異なる色しかない場合、ツールは、ほぼ重複してパレットを充填することを避けます。 編集パレットの10まで、手動で色を追加できます。"
        },
        {
          "question": "色を自分で選ぶか編集できますか?",
          "answer": "はい。画像のサンプリングマーカーをドラッグして色を選択したり、カラーピッカーやHEX入力を使用して個々のスウォッチを調整します。"
        },
        {
          "question": "編集を何度も上書きしますか?",
          "answer": "はい。再抽出すると新しいパレットが生成されます。色を編集した場合は、ツールはそれらを交換する前に確認を依頼します。現在のパレットを維持するようにキャンセルします。"
        },
        {
          "question": "作品のシェアカードを作ってみませんか?",
          "answer": "元の画像オプションは、サポートされている出力制限内での完全な構成を保存します。 固定アスペクト比はアートワークをトリミングするかもしれませんが、ダウンロードする前にプレビュー内の画像を移動またはズームすることができますPNG。"
        }
      ]
    },
    "ko": {
      "title": "이미지 색상 추출 및 팔레트 카드 만들기 | Tool4Furry",
      "description": "이미지에서 색을 추출하고 색상 견본을 편집하거나 HEX와 RGB 값을 복사하세요. 작품을 넣은 PNG 팔레트 카드를 브라우저에서 만들 수 있습니다.",
      "h1": "색상 팔레트 추출기",
      "intro": "작품에 쓰인 색을 찾아 팔레트를 다듬고 원본 이미지와 색상을 한 장의 공유용 카드에 담으세요.",
      "headings": {
        "steps": "사용 방법",
        "limitations": "지원된 체재 & 제한",
        "faq": "자주 묻는 질문"
      },
      "steps": [
        "**이미지 추가:** 이미지를 선택하거나 끌어 놓으면 주요 색상을 자동으로 추출합니다.",
        "**팔레트 추출:** 균형, 선명함, 밝음 등 색상 방향을 정하고 목표 색상 수를 3~10개 중에서 선택하세요.",
        "**색상 편집:** 이미지에서 색을 직접 선택하거나 색상 선택 도구와 HEX 입력을 사용하세요. 견본을 추가, 삭제, 정렬하거나 복사할 수 있습니다.",
        "**팔레트 다운로드:** 기본 팔레트 카드 또는 이미지가 포함된 카드를 만드세요. 배치, 출력 비율과 색상 수를 고른 뒤 PNG로 저장합니다."
      ],
      "limitations": [
        "PNG, JPEG, WebP 및 지원되는 정적 AVIF 이미지 하나를 분석할 수 있습니다. 움직이는 이미지와 일부 특수 이미지 형식은 지원하지 않습니다.",
        "파일 크기 및 해상도 제한은 장치에 따라 다릅니다. 해당 제한에 대한 도구를 확인하십시오.",
        "완전히 투명한 이미지는 분석할 수 없습니다. 투명 영역은 무시하고 비슷한 색은 합칠 수 있습니다. 추출한 색은 정확한 색 일치가 필요한 작업보다는 창작 참고용입니다.",
        "모든 처리는 브라우저에서 이루어지며 영구 저장하지 않습니다. 공유 카드는 원본 이미지를 대신하는 것이 아니라 작품과 팔레트를 함께 보여 주기 위한 것입니다. 고정 출력 비율을 사용하면 작품 일부가 잘릴 수 있습니다."
      ],
      "faq": [
        {
          "question": "이미지가 서버로 업로드되나요?",
          "answer": "아니오. 이미지는 읽고, 분석하고, 편집하고 그(것)들을 업로드하지 않고 브라우저에서 직접 렌더링됩니다."
        },
        {
          "question": "요청한 것보다 적은 색상이 나온 이유는 무엇인가요?",
          "answer": "한 이미지에 뚜렷한 색이 몇 가지뿐이면 비슷한 색을 반복해 팔레트를 채우지 않습니다. 편집 팔레트에 색상 견본을 직접 추가할 수 있으며 최대 10개까지 사용할 수 있습니다."
        },
        {
          "question": "색상을 직접 고르거나 편집할 수 있나요?",
          "answer": "예. 색상을 선택하거나 색상 선택기 및 HEX 입력을 사용하여 이미지를 샘플링 마커를 드래그하십시오."
        },
        {
          "question": "색을 다시 추출하면 편집 내용이 덮어써지나요?",
          "answer": "예. 재-extracting은 새로운 팔레트를 생성합니다. 색상을 편집 한 경우 도구는 변경하기 전에 확인을 요청합니다. 현재 팔레트를 유지하려면 취소하십시오."
        },
        {
          "question": "공유 카드를 만들면 작품이 잘리나요?",
          "answer": "원본 이미지 옵션은 지원된 출력 제한 내의 전체 구성을 보존합니다. 고정 측면 비율은 작품을 작을 수 있지만 미리보기에 이미지를 이동하거나 확대 할 수 있습니다 PNG ."
        }
      ]
    },
    "es": {
      "title": "Extractor de paletas en línea – Colores y paletas a partir de imágenes | Tool4Furry",
      "description": "Extrae colores de una imagen, edita la paleta y crea una lámina para compartir.",
      "h1": "Extractor de paletas",
      "intro": "Descubre los colores en tu obra de arte, afina tu paleta y reúne tu imagen y colores en una carta de compartir.",
      "headings": {
        "steps": "Cómo se usa",
        "limitations": "Compatibilidad y límites",
        "faq": "Preguntas frecuentes"
      },
      "steps": [
        "**Añadir una imagen** Elija o arrastre en una imagen. La herramienta extrae automáticamente sus colores principales.",
        "**Extraiga su paleta** Elija una dirección de color, como Balanced, Colorful o Bright, y seleccione 3 – 10 colores de destino.",
        "**Refina tus colores** Escoja los colores directamente de la imagen, utilice el selector de color o introduzca los valores HEX. Agregue, retire, reordene o copie los swatches según sea necesario.",
        "**Descargue su paleta** Guardar una simple tarjeta de paleta, o combinar su arte con una tira de color. Elija el diseño, la relación de salida y el número de colores, luego descargar un PNG."
      ],
      "limitations": [
        "Soportes PNG, JPEG, WebP y imágenes estáticas seleccionadas AVIF. Una imagen a la vez. Animaciones y algunos formatos de imagen especializados no son compatibles.",
        "El tamaño de archivo y los límites de resolución dependen de su dispositivo. Compruebe la herramienta para los límites aplicables.",
        "No se pueden analizar imágenes totalmente transparentes. Se ignoran las áreas transparentes y se pueden combinar colores similares. Los colores extractados están destinados a referencia creativa en lugar de trabajo crítico con colores.",
        "Todo el procesamiento ocurre localmente en su navegador, sin almacenamiento persistente. Las tarjetas de participación están destinadas a presentar obras de arte y su paleta, no reemplazar la imagen original. Las ratios de salida fija pueden recortar partes de la obra de arte."
      ],
      "faq": [
        {
          "question": "¿Mis imágenes están subidas a un servidor?",
          "answer": "No. Sus imágenes son leídas, analizadas, editadas y renderizadas directamente en su navegador sin subirlas."
        },
        {
          "question": "¿Por qué he conseguido menos colores de lo solicitado?",
          "answer": "Si una imagen tiene sólo unos pocos colores distintos, la herramienta evita llenar su paleta con cerca de duplicados. Puede añadir colores manualmente, con hasta 10 swatches en su paleta editada."
        },
        {
          "question": "¿Puedo elegir o editar los colores yo mismo?",
          "answer": "Sí. Arrastre los marcadores de muestreo sobre su imagen para elegir colores, o utilice el selector de color y la entrada HEX para ajustar los relojes individuales."
        },
        {
          "question": "¿Volverá a extraír mis ediciones?",
          "answer": "Sí. Reextracting genera una nueva paleta. Si ha editado sus colores, la herramienta pide confirmación antes de reemplazarlos. Cancelar para mantener su paleta actual."
        },
        {
          "question": "¿Creará una tarjeta de compartir mi obra de arte?",
          "answer": "La opción Imagen Original conserva la composición completa dentro de los límites de salida soportados. Las ratios de aspecto fijo pueden recortar la obra de arte, pero puede mover o ampliar la imagen en la vista previa antes de descargar su PNG."
        }
      ]
    },
    "pt-BR": {
      "title": "Extrair paleta de cores de uma imagem online | Tool4Furry",
      "description": "Extraia cores de imagens, edite amostras, copie HEX ou RGB e monte cartões de paleta em PNG. Todo o processamento ocorre no navegador.",
      "h1": "Extrator de paleta de cores",
      "intro": "Descubra as cores da sua imagem, ajuste a paleta e reúna a imagem e suas cores em um cartão compartilhável.",
      "headings": {
        "steps": "Como usar",
        "limitations": "Formatos e limitações",
        "faq": "Perguntas frequentes"
      },
      "steps": [
        "**Adicionar uma imagem** Escolha ou arrasta uma imagem. A ferramenta extrai automaticamente as cores principais.",
        "**Extraia sua paleta.** Escolha uma preferência de cores, como Equilibrada, Colorida ou Brilhante, e selecione de 3 a 10 cores.",
        "**Refinem as suas cores** Escolha cores diretamente da imagem, use o selector de cores ou introduz valores HEX. Adicione, remova, reordene ou copie as amostras conforme necessário.",
        "**Baixe a sua paleta** Salve um cartão de paleta simples, ou junte a sua obra de arte com uma faixa de cores. Escolha o layout, a relação de saída e o número de cores, e depois baixe uma PNG."
      ],
      "limitations": [
        "Suporta PNG, JPEG, WebP e imagens AVIF estáticas selecionadas. Uma imagem por vez. Animações e alguns formatos de imagem especializados não são suportados.",
        "O tamanho do arquivo e os limites de resolução dependem do seu dispositivo. Verifique na ferramenta os limites aplicáveis.",
        "Imagens totalmente transparentes não podem ser analisadas. A ferramenta ignora regiões transparentes e pode agrupar cores semelhantes. As cores extraídas servem como referência criativa e não são adequadas a trabalhos que exigem alta precisão cromática.",
        "Todos os processamentos ocorrem localmente no seu navegador, sem armazenamento persistente. Os cartões de compartilhamento são destinados a apresentar a obra e sua paleta, não substituem a imagem original."
      ],
      "faq": [
        {
          "question": "As minhas imagens são carregadas num servidor?",
          "answer": "Não. As suas imagens são lidas, analisadas, editadas e renderizadas diretamente no seu navegador sem carregá-las."
        },
        {
          "question": "Por que recebi menos cores do que pediram?",
          "answer": "Se uma imagem tem apenas algumas cores distintas, a ferramenta evita preencher sua paleta com quase duplicados. Você pode adicionar cores manualmente, com até 10 exibições na sua paleta editada."
        },
        {
          "question": "Posso escolher ou editar cores sozinho?",
          "answer": "Sim. Arraste os marcadores de amostragem sobre a imagem para escolher cores, ou use o selector de cores e a entrada HEX para ajustar as amostras individuais."
        },
        {
          "question": "A extracção de novo vai sobreescrever as minhas edições?",
          "answer": "Sim, a re-extração gera uma nova paleta. Se você modificou suas cores, a ferramenta pede confirmação antes de substituí-las. Cancela para manter a sua paleta atual."
        },
        {
          "question": "A criação de um cartão de compartilhamento vai cortar a minha arte?",
          "answer": "A opção Imagem Original preserva a composição completa dentro dos limites de saída suportados. As proporções de aspecto fixas podem cortar a obra de arte, mas você pode mover ou ampliar a imagem na prévia antes de baixar sua PNG."
        }
      ]
    },
    "de": {
      "title": "Farbpalette aus Bildern erstellen und Farben auswählen | Tool4Furry",
      "description": "Extrahiere Farben aus Bildern, bearbeite Farbfelder, kopiere HEX- oder RGB-Werte und erstelle PNG-Palettenkarten. Alles läuft lokal im Browser.",
      "h1": "Farbpalette aus Bildern",
      "intro": "Entdecke die Farben deines Bildes, passe die Palette an und gestalte daraus eine Karte zum Teilen.",
      "headings": {
        "steps": "So funktioniert’s",
        "limitations": "Unterstützte Formate und Grenzen",
        "faq": "Häufige Fragen"
      },
      "steps": [
        "**Bild hinzufügen** Wähle ein Bild oder ziehe es in den Arbeitsbereich. Seine Hauptfarben werden automatisch ermittelt.",
        "**Palette erstellen** Wähle eine Farbstimmung wie „Ausgewogen“, „Farbenfroh“ oder „Hell“ und lege 3–10 Zielfarben fest.",
        "**Farben bearbeiten** Nimm Farben direkt aus dem Bild auf, nutze die Farbauswahl oder gib HEX-Werte ein. Füge Farbfelder hinzu, entferne, sortiere oder kopiere sie.",
        "**Palette herunterladen** Speichere eine einfache Palettenkarte oder ergänze das Bild um eine Farbleiste. Wähle Anordnung, Seitenverhältnis und Farbanzahl und speichere die PNG-Datei."
      ],
      "limitations": [
        "Unterstützt PNG, JPEG, WebP und ausgewählte statische AVIF-Bilder, jeweils ein Bild zurzeit. Animationen und manche Sonderformate sind nicht möglich.",
        "Die Grenzen für Dateigröße und Auflösung hängen vom Gerät ab. Die geltenden Limits stehen im Tool.",
        "Vollständig transparente Bilder lassen sich nicht analysieren. Transparente Bereiche werden ignoriert und ähnliche Farben können zusammengefasst werden. Die Ergebnisse dienen als Gestaltungshilfe und sind nicht für farbkritische Aufgaben gedacht.",
        "Die Verarbeitung läuft lokal im Browser ohne dauerhafte Speicherung. Palettenkarten präsentieren das Bild mit seiner Palette. Sie ersetzen die Originaldatei nicht. Feste Seitenverhältnisse können Ausschnitte abschneiden."
      ],
      "faq": [
        {
          "question": "Werden meine Bilder auf einen Server hochgeladen?",
          "answer": "Nein. Lesen, Analyse, Bearbeitung und Darstellung finden ohne Upload direkt im Browser statt."
        },
        {
          "question": "Warum enthält die Palette weniger Farben als gewählt?",
          "answer": "Bei wenigen unterschiedlichen Farben vermeidet das Tool fast identische Farbfelder. Du kannst Farben selbst hinzufügen, insgesamt bis zu zehn Farbfelder."
        },
        {
          "question": "Kann ich Farben selbst auswählen und bearbeiten?",
          "answer": "Ja. Ziehe die Markierungen über das Bild, um Farben aufzunehmen. Einzelne Farbfelder lassen sich auch über die Farbauswahl oder per HEX-Wert ändern."
        },
        {
          "question": "Werden meine Änderungen beim erneuten Extrahieren ersetzt?",
          "answer": "Ja. Das Tool erstellt eine neue Palette. Nach manueller Bearbeitung fragt es vor dem Ersetzen nach. Mit „Abbrechen“ behältst du die aktuelle Palette."
        },
        {
          "question": "Wird mein Bild für die Palettenkarte zugeschnitten?",
          "answer": "„Originalbild“ erhält den gesamten Bildausschnitt innerhalb der Ausgabelimits. Feste Seitenverhältnisse können das Bild beschneiden. Vor dem PNG-Download kannst du das Bild in der Vorschau verschieben oder zoomen."
        }
      ]
    },
    "fr": {
      "title": "Extraire une palette de couleurs d’une image | Tool4Furry",
      "description": "Repérez les couleurs dominantes d’une image et prélevez des couleurs précises pour composer une palette.",
      "h1": "Extraction de palettes",
      "intro": "Repérez les couleurs de votre création, affinez votre palette et associez l’image et les couleurs sur une carte à partager.",
      "headings": {
        "steps": "Mode d’emploi",
        "limitations": "Formats pris en charge et limites",
        "faq": "Questions fréquentes"
      },
      "steps": [
        "**Ajouter une image** Choisissez ou faites glisser une image. L’outil extrait automatiquement ses couleurs principales.",
        "**Extraire votre palette** Choisissez une direction de couleur, comme équilibrée, colorée ou brillante, et sélectionnez 3–10 couleurs cibles.",
        "**Raffinons nos couleurs** Choisissez les couleurs directement à partir de l’image, utilisez le sélecteur de couleurs ou entrez des valeurs HEX. Ajouter, supprimer, réorganiser ou copier les échantillons selon les besoins.",
        "**Téléchargez votre palette** Conservez une simple carte de palette, ou combinez vos œuvres avec une bande de couleurs. Choisissez la mise en page, le rapport de sortie et le nombre de couleurs, puis téléchargez un PNG."
      ],
      "limitations": [
        "Prend en charge les images PNG, JPEG, WebP et AVIF statiques sélectionnées. Une image à la fois. Les animations et certains formats d’images spécialisés ne sont pas pris en charge.",
        "La taille des fichiers et les limites de résolution dépendent de votre appareil. Vérifiez dans l’outil les limites applicables.",
        "Les images entièrement transparentes ne peuvent pas être analysées. Les zones transparentes sont ignorées et des couleurs similaires peuvent être combinées. Les couleurs extraites sont destinées à une référence créative plutôt qu’à un travail critique des couleurs.",
        "Tout le traitement se fait localement dans votre navigateur, sans stockage permanent. Les cartes de partage sont destinées à présenter l’œuvre d’art et sa palette, et non à remplacer l’image originale. Les ratios de sortie fixes peuvent réduire certaines parties de l’œuvre."
      ],
      "faq": [
        {
          "question": "Mes images sont-elles envoyées à un serveur ?",
          "answer": "Vos images sont lues, analysées, éditées et rendues directement dans votre navigateur sans les envoyer à un serveur."
        },
        {
          "question": "Pourquoi j’ai obtenu moins de couleurs ?",
          "answer": "Si une image n’a que quelques couleurs distinctes, l’outil évitera de remplir votre palette de presque des copies. Vous pouvez ajouter des couleurs manuellement, avec jusqu’à 10 échantillons dans votre palette modifiée."
        },
        {
          "question": "Puis-je choisir ou modifier les couleurs moi-même ?",
          "answer": "- Oui, c’est vrai. Tirez les marqueurs d’échantillonnage sur votre image pour choisir les couleurs, ou utilisez le sélecteur de couleurs et l’entrée HEX pour ajuster les échantillons individuels."
        },
        {
          "question": "L’extraction de nouveau va-t-elle écraser mes modifications ?",
          "answer": "- Oui, c’est vrai. L’extraction génère une nouvelle palette. Si vous avez modifié vos couleurs, l’outil demande une confirmation avant de les remplacer. Annuler pour garder votre palette actuelle."
        },
        {
          "question": "La création d’une carte de partage va-t-elle détruire mes œuvres d’art ?",
          "answer": "L’option Image originale préserve la composition complète dans les limites de sortie prises en charge. Des ratios d’aspect fixes peuvent couper l’œuvre d’art, mais vous pouvez déplacer ou zoomer l’image dans l’aperçu avant de télécharger votre PNG."
        }
      ]
    }
  },
  "pdf-merge": {
    "zh-Hant": {
      "title": "線上 PDF 合併工具 - 拖曳排序並在瀏覽器中合併 | Tool4Furry",
      "description": "免費線上合併多個 PDF 檔案，自由調整檔案順序，一鍵產生並下載合併後的 PDF。無需上傳伺服器，所有處理均在瀏覽器本機完成。",
      "h1": "PDF 合併",
      "intro": "將多個 PDF 整理成一份文件。新增檔案、調整順序，然後合併下載。",
      "steps": [
        "**新增 PDF：** 選擇或拖入需要合併的 PDF 檔案，可一次新增多個。",
        "**調整順序：** 拖曳檔案行改變合併順序，也可以移除不需要的檔案。",
        "**合併檔案：** 按一下「合併 PDF」，等待瀏覽器完成處理。",
        "**下載結果：** 合併成功後按一下「下載 PDF」，儲存產生的文件。"
      ],
      "limitations": [
        "支援瀏覽器本機合併常規 PDF 檔案。",
        "最多 100 個檔案、累計 96 MiB、單檔案 32 MiB，合併後最多 1000 頁。",
        "輸出 PDF 最大 128 MiB。",
        "不支援加密、損壞或無法正常解析的 PDF。",
        "檔案不會上傳到伺服器，也不會由本站持久儲存。",
        "合併耗時和可處理規模受瀏覽器及裝置資源限制。"
      ],
      "faq": [
        {
          "question": "PDF 檔案會上傳到伺服器嗎？",
          "answer": "不會。檔案讀取、排序和合並均在目前瀏覽器中完成，本站不會接收或持久儲存這些檔案。"
        },
        {
          "question": "可以自己調整 PDF 合併順序嗎？",
          "answer": "可以。拖曳檔案行即可改變順序，最終 PDF 會按照列表順序合併。重新排序後需要重新產生合併結果。"
        },
        {
          "question": "為什麼有些 PDF 不能合併？",
          "answer": "損壞、加密、無法解析或超過工具資源限制的檔案可能無法處理。可以檢查原檔案是否能正常開啟，以及是否超出檔案和頁數限制。"
        }
      ]
    },
    "ja": {
      "title": "オンライン PDF 結合ツール - ページ順を調整して結合 | Tool4Furry",
      "description": "複数の PDF を無料で結合し、好きな順番に並べてダウンロードできます。ファイルをアップロードせず、ブラウザー内で処理します。",
      "h1": "PDF 結合",
      "intro": "複数の PDF をひとつにまとめます。ファイルを追加して順番を調整し、結合した PDF をダウンロードできます。",
      "steps": [
        "**PDFファイルを追加** 組み合わせる PDF ファイルを選択します。",
        "**ファイルを整理する** ファイルをドラッグして注文を変更したり、不要なファイルを削除したりできます。",
        "**マージ** [マージ] を選択し、ブラウザが文書を処理するようにします。",
        "**ダウンロード** 合併PDFの準備ができたら、ダウンロードを選択して保存します。"
      ],
      "limitations": [
        "お使いのブラウザに標準PDFファイルをローカルに結合します。",
        "最大 100 ファイル、96 MiB 合計、32 ファイルごとに MiB、および1,000 結合されたページ。",
        "最高の出力サイズ:128 MiB。",
        "暗号化、破損、または未サポートのPDF処理はできません。",
        "Tool4Furry はファイルのアップロードや永続保存を行いません。",
        "処理時間と利用可能な容量は、ブラウザやデバイスによって異なります。"
      ],
      "faq": [
        {
          "question": "私のPDFファイルはサーバーにアップロードされていますか?",
          "answer": "いいえ。ファイルはブラウザで読み直し、マージされます。 Tool4Furry それらを受信または永続的に保存しません。"
        },
        {
          "question": "PDFの注文は変更できますか?",
          "answer": "はい。ファイル行をドラッグして、必要な順番にドラッグします。マージされたPDFは、そのリストに従います。ファイルを再注文すると、以前の結果が無効になりますので、ダウンロードする前に再びマージします。"
        },
        {
          "question": "PDFをマージできないのはなぜですか?",
          "answer": "暗号化、破損、不可分、または大きすぎるファイルが拒否される場合があります。元のファイルは正しく開き、ファイルとページ内の制限にとどまることを確認してください。"
        }
      ]
    },
    "ko": {
      "title": "온라인 PDF 합치기 및 페이지 순서 정리 | Tool4Furry",
      "description": "여러 PDF 파일의 순서를 정하고 하나로 합쳐 무료로 다운로드하세요. 파일은 업로드 없이 브라우저에서 처리합니다.",
      "h1": "PDF 합치기",
      "intro": "여러 PDF를 한 문서로 합칩니다. 파일을 추가하고 원하는 순서로 정렬한 다음 결과를 다운로드하세요.",
      "steps": [
        "**PDF 추가:** 합칠 PDF 파일을 선택하거나 끌어 놓으세요.",
        "**순서 정리:** 파일을 드래그해 순서를 바꾸고 필요 없는 파일을 제거하세요.",
        "**합치기:** 브라우저에서 문서를 합칩니다.",
        "**다운로드:** 합친 PDF를 저장하세요."
      ],
      "limitations": [
        "브라우저에서 기본적으로 표준 PDF 파일을 결합합니다.",
        "파일은 최대 100개, 파일당 32 MiB, 전체 96 MiB까지 추가할 수 있으며 합친 문서는 최대 1,000페이지입니다.",
        "최대 산출 크기: 128 MiB.",
        "암호화되었거나 손상되었거나 지원하지 않는 PDF는 처리할 수 없습니다.",
        "Tool4Furry는 파일을 업로드하거나 영구적으로 저장하지 않습니다.",
        "처리 시간 및 사용 가능한 용량은 브라우저와 장치에 달려 있습니다."
      ],
      "faq": [
        {
          "question": "PDF 파일이 서버로 업로드되나요?",
          "answer": "아니요. PDF 읽기, 순서 변경, 병합은 브라우저에서 이루어집니다. Tool4Furry는 파일을 받거나 영구 저장하지 않습니다."
        },
        {
          "question": "PDF 파일의 순서를 바꿀 수 있나요?",
          "answer": "예. 파일을 원하는 순서로 끌어 옮기면 합친 PDF에 반영됩니다. 파일이나 순서를 바꾸면 이전 결과가 무효가 되므로 다시 병합한 뒤 다운로드하세요."
        },
        {
          "question": "일부 PDF를 합칠 수 없는 이유는 무엇인가요?",
          "answer": "암호화되거나 손상되었거나 지원하지 않는 파일, 또는 한도를 초과한 파일은 처리할 수 없습니다. 원본이 정상적으로 열리는지와 파일 및 페이지 한도를 확인하세요."
        }
      ]
    },
    "es": {
      "title": "Unir PDF en línea – Combinar documentos sin subirlos | Tool4Furry",
      "description": "Ordena y combina documentos PDF en el navegador, sin subirlos a un servidor.",
      "h1": "Unir PDF",
      "intro": "Reúne varios archivos PDF en un documento. Añádelos, ordénalos y descarga el PDF combinado.",
      "steps": [
        "**Agregar PDFs** Elija o suelte los archivos PDF que desea combinar.",
        "**Arreglar archivos** Arrastre archivos para cambiar su orden, o eliminar archivos que ya no necesita.",
        "**Merge** Seleccione Merge y deje que su navegador procese los documentos.",
        "**Descargar** Cuando el fusionado PDF está listo, seleccione Descargar para guardarlo."
      ],
      "limitations": [
        "Combina archivos PDF estándar directamente en el navegador.",
        "Hasta 100 archivos, 96 MiB en total, 32 MiB por archivo y 1.000 páginas combinadas.",
        "El archivo de salida admite hasta 128 MiB.",
        "No se pueden procesar archivos PDF cifrados, dañados o incompatibles.",
        "Tool4Furry no sube los archivos ni los almacena de forma permanente.",
        "El tiempo y la capacidad de procesamiento dependen del navegador y del dispositivo."
      ],
      "faq": [
        {
          "question": "¿Son mis archivos PDF subidos a un servidor?",
          "answer": "No. Los archivos son leídos, reordenados y fusionados en su navegador. Tool4Furry no los recibe o almacena constantemente."
        },
        {
          "question": "¿Puedo cambiar el orden de mis PDF?",
          "answer": "Sí. Arrastre las filas de archivos en el orden que desee. El fusionado PDF sigue esa lista. Reordenar los archivos invalida el resultado anterior, así que fusionarse nuevamente antes de descargar."
        },
        {
          "question": "¿Por qué no se pueden fusionar algunos PDF?",
          "answer": "Los archivos cifrados, dañados, inparables o sobredimensionados pueden ser rechazados. Compruebe que los originales se abren correctamente y permanezcan dentro de los límites de archivo y página."
        }
      ]
    },
    "pt-BR": {
      "title": "Juntar PDFs online e reorganizar páginas | Tool4Furry",
      "description": "Junte vários PDFs gratuitamente na ordem que quiser e baixe o resultado. Tudo acontece no seu navegador, sem enviar arquivos.",
      "h1": "Juntar PDFs",
      "intro": "Reúna vários PDFs em um só documento. Adicione os arquivos, escolha a ordem e baixe o PDF final.",
      "steps": [
        "**Adicionar PDFs** Escolha ou solte os arquivos PDF que deseja combinar.",
        "**Arranjar arquivos** Arraste arquivos para alterar sua ordem, ou remova arquivos que não precisam mais.",
        "**Fusão** Selecione Merger e deixe o seu navegador processar os documentos.",
        "**Baixar** Quando o PDF combinado estiver pronto, selecione Download para salvá-lo."
      ],
      "limitations": [
        "Combina arquivos PDF padrão localmente no seu navegador.",
        "Até 100 arquivos, 96 MiB no total, 32 MiB por arquivo e 1.000 páginas combinadas.",
        "Tamanho máximo de saída: 128 MiB.",
        "Os PDFs criptografados, danificados ou não suportados não podem ser processados.",
        "Os arquivos não são carregados ou armazenados persistentemente pelo Tool4Furry.",
        "O tempo de processamento e a capacidade disponível dependem do navegador e do dispositivo."
      ],
      "faq": [
        {
          "question": "Os meus arquivos PDF estão carregados num servidor?",
          "answer": "Não. A leitura, a reorganização e a junção dos arquivos ocorrem no navegador. O Tool4Furry não recebe nem armazena seus arquivos de forma persistente."
        },
        {
          "question": "Posso alterar a ordem dos meus PDFs?",
          "answer": "Sim. Arraste as linhas de arquivo na ordem que você deseja. O PDF combinado segue essa lista. Reordem de arquivos inválida o resultado anterior, por isso, combine novamente antes de fazer o download."
        },
        {
          "question": "Por que alguns PDFs não podem ser fundidos?",
          "answer": "Os arquivos criptografados, danificados, imperdíveis ou de tamanho excessivo podem ser rejeitados. Verifique se os originais se abrem corretamente e permaneçam dentro dos limites do arquivo e da página."
        }
      ]
    },
    "de": {
      "title": "PDF-Dateien online zusammenführen und sortieren | Tool4Furry",
      "description": "Füge kostenlos mehrere PDF-Dateien zusammen und bringe sie in die gewünschte Reihenfolge. Die Verarbeitung läuft lokal im Browser.",
      "h1": "PDF zusammenführen",
      "intro": "Führe mehrere PDF-Dateien zusammen. Füge deine Dateien hinzu, sortiere sie und lade das fertige Dokument herunter.",
      "steps": [
        "**PDFs hinzufügen** Wähle die gewünschten PDF-Dateien aus oder ziehe sie in den Arbeitsbereich.",
        "**Dateien sortieren** Ziehe die Dateien in die richtige Reihenfolge oder entferne die, die du nicht mehr brauchst.",
        "**Zusammenführen** Klicke auf „Zusammenführen“. Der Browser verarbeitet die Dokumente.",
        "**Speichern** Lade das fertige PDF herunter."
      ],
      "limitations": [
        "Führt gewöhnliche PDF-Dateien lokal in deinem Browser zusammen.",
        "Bis zu 100 Dateien, 96 MiB insgesamt, 32 MiB pro Datei und zusammen höchstens 1.000 Seiten.",
        "Die Ausgabedatei darf höchstens 128 MiB groß sein.",
        "Verschlüsselte, beschädigte oder nicht unterstützte PDFs lassen sich nicht verarbeiten.",
        "Tool4Furry lädt deine Dateien nicht hoch und speichert sie nicht dauerhaft.",
        "Verarbeitungszeit und verfügbare Kapazität hängen vom Browser und Gerät ab."
      ],
      "faq": [
        {
          "question": "Werden meine PDF-Dateien auf einen Server hochgeladen?",
          "answer": "Nein. Dein Browser liest und sortiert die Dateien und führt sie zusammen. Tool4Furry erhält sie nicht und speichert sie nicht dauerhaft."
        },
        {
          "question": "Kann ich die Reihenfolge der PDFs ändern?",
          "answer": "Ja. Ziehe die Dateizeilen in die gewünschte Reihenfolge. Das PDF übernimmt diese Reihenfolge. Wenn du sie nachträglich änderst, führe die Dateien vor dem Download erneut zusammen."
        },
        {
          "question": "Warum lassen sich manche PDFs nicht zusammenführen?",
          "answer": "Verschlüsselte, beschädigte, nicht lesbare oder zu große Dateien können abgelehnt werden. Prüfe, ob sich die Originale öffnen lassen und die Datei- und Seitenlimits einhalten."
        }
      ]
    },
    "fr": {
      "title": "Fusionner des PDF en ligne et réorganiser les fichiers | Tool4Furry",
      "description": "Combinez plusieurs PDF, réorganisez les fichiers et téléchargez le PDF fusionné. Le traitement s’effectue dans le navigateur.",
      "h1": "Fusion de PDF",
      "intro": "Réunissez plusieurs fichiers PDF dans un seul document. Ajoutez vos fichiers, placez-les dans l’ordre souhaité et téléchargez le PDF fusionné.",
      "steps": [
        "**Ajouter des fichiers PDF** Choisissez ou laissez tomber les fichiers PDF que vous souhaitez combiner.",
        "**Arrangez les fichiers** Faites glisser des fichiers pour modifier leur ordre ou supprimez des fichiers dont vous n’avez plus besoin.",
        "**Fusion** Sélectionnez fusionner et laissez votre navigateur traiter les documents.",
        "**Télécharger** Lorsque le PDF fusionné est prêt, sélectionnez Télécharger pour le sauvegarder."
      ],
      "limitations": [
        "Combine des fichiers PDF standard localement dans votre navigateur.",
        "Jusqu’à 100 fichiers, 96 MiB au total, 32 MiB par fichier, et 1000 pages combinées.",
        "Taille de sortie maximale : 128 MiB.",
        "Les fichiers PDF chiffrés, endommagés ou non pris en charge ne peuvent pas être traités.",
        "Les fichiers ne sont ni envoyés à un serveur ni conservés de façon permanente par Tool4Furry.",
        "Le temps de traitement et la capacité disponible dépendent du navigateur et de l’appareil."
      ],
      "faq": [
        {
          "question": "Mes fichiers PDF sont-ils envoyés à un serveur ?",
          "answer": "Les fichiers sont lus, réorganisés et fusionnés dans votre navigateur. Tool4Furry ne les reçoit pas ou ne les stocke pas constamment."
        },
        {
          "question": "Puis-je modifier l’ordre de mes fichiers PDF ?",
          "answer": "- Oui, c’est vrai. Tirez les rangées de fichiers dans l’ordre que vous voulez. Le PDF fusionné suit cette liste. Réorganiser les fichiers annule le résultat précédent, donc fusionner à nouveau avant le téléchargement."
        },
        {
          "question": "Pourquoi certains fichiers PDF ne peuvent-ils pas être fusionnés ?",
          "answer": "Les fichiers cryptés, endommagés, imperceptibles ou surdimensionnés peuvent être rejetés. Vérifiez que les originaux s’ouvrent correctement et restez dans les limites du fichier et de la page."
        }
      ]
    }
  },
  "pdf-split": {
    "zh-Hant": {
      "title": "線上 PDF 分割工具 - 預覽頁面並擷取 PDF | Tool4Furry",
      "description": "線上預覽 PDF 頁面，按一下選擇或輸入頁碼範圍，提取指定頁面為一個 PDF，或將選取頁面逐頁匯出為 ZIP。全部在瀏覽器本機處理，無需上傳檔案。",
      "h1": "PDF 分割",
      "intro": "預覽每一頁，選出需要的內容。將選取頁面合成 PDF，或逐頁打包下載。",
      "steps": [
        "**新增 PDF：** 選擇或拖入一個 PDF，檢視檔案資訊和頁面縮圖。",
        "**選擇頁面：** 按一下縮圖選擇需要的頁面，也可以透過頁碼範圍快速指定，例如 1-3,5。",
        "**選擇輸出：** 使用「單個 PDF」將選取的頁面提取為一份文件，或選擇「逐頁 ZIP」將每頁儲存為獨立 PDF。",
        "**產生與下載：** 按一下「提取 PDF」或「產生 ZIP」，處理完成後下載結果。"
      ],
      "limitations": [
        "支援常規 PDF 的指定頁面提取，以及將選取頁面逐頁匯出為 ZIP。",
        "單個輸入 PDF 最大 32 MiB、最多 1000 頁；不支援加密、損壞或無法解析的 PDF。",
        "單個 PDF 輸出最大 128 MiB；逐頁 ZIP 最多選擇 200 頁，輸出總量上限為 96 MiB。",
        "頁碼範圍支援單頁及連續區間；重複、越界或無效範圍會被拒絕。",
        "頁面預覽由瀏覽器本機渲染。某些 PDF 可能無法顯示預覽，但仍可能正常提取頁面。",
        "檔案處理均在瀏覽器本機完成，不上傳伺服器，也不會由本站持久儲存。效能取決於瀏覽器和裝置。"
      ],
      "faq": [
        {
          "question": "PDF 檔案會上傳到伺服器嗎？",
          "answer": "不會。PDF 的讀取、頁面預覽、提取和 ZIP 產生均在目前瀏覽器本機完成，本站不會接收或持久儲存這些檔案。"
        },
        {
          "question": "如何指定需要拆分的頁面？",
          "answer": "可以直接按一下頁面縮圖，也可以輸入頁碼範圍。例如 1-3 表示第 1 至第 3 頁，1,3,5 表示第 1、3、5 頁。手動輸入的有效順序將用於輸出；透過縮圖選擇時則按原始頁碼排列。"
        },
        {
          "question": "單個 PDF 和逐頁 ZIP 有什麼區別？",
          "answer": "「單個 PDF」將選取的頁面組合為一份 PDF；「逐頁 ZIP」把每個選取的頁面儲存成獨立 PDF，再統一打包下載。ZIP 內的檔名保留原文件頁碼。"
        },
        {
          "question": "為什麼有些 PDF 頁面無法預覽？",
          "answer": "部分 PDF 的內容或編碼可能無法在瀏覽器中正常渲染。如果原文件仍可解析，可以嘗試按頁碼提取；損壞、加密或超出限制的 PDF 則可能無法處理。"
        }
      ]
    },
    "ja": {
      "title": "オンライン PDF 分割ツール - ページを選んで抽出 | Tool4Furry",
      "description": "PDF をプレビューし、画面上でページを選ぶかページ範囲を入力して抽出します。ひとつの PDF、またはページごとの PDF をまとめた ZIP をダウンロードできます。",
      "h1": "PDF 分割",
      "intro": "PDF をページごとに確認してから、必要なページだけ選びます。ひとつの PDF、またはページごとに分けた PDF の ZIP として保存できます。",
      "steps": [
        "**追加 PDF** ページプレビューをロードするPDFを選択します。",
        "**ページを選択** このページのサムネイルをクリックするか、1 - 3,5などの範囲を入力します。",
        "**出力を選択** シングルPDFを選択して、選択したページを組み合わせる、またはページごとにZIPして、それらを個別に保存します。",
        "**生成とダウンロード** 抽出するか、または作成して下さいZIPを、そして終了するファイルをダウンロードして下さい。"
      ],
      "limitations": [
        "選択したページをひとつの PDF にまとめるか、ページ別の PDF を ZIP として保存できます。",
        "入力は 32 MiB、1,000 ページまでです。暗号化されている、破損している、または読み込めない PDF には対応していません。",
        "単一 PDF の出力は 128 MiB までです。ページ別 ZIP は、選択した最大 200 ページ、出力 96 MiB までです。",
        "無効なページ、重複したページ、範囲外のページは指定できません。",
        "プレビューはブラウザー内で行います。プレビューできなくても抽出できるページがあります。",
        "ファイルはブラウザー内で処理し、アップロードや永続的な保存は行いません。処理速度は端末によって異なります。"
      ],
      "faq": [
        {
          "question": "PDF ファイルはアップロードされますか？",
          "answer": "ファイルはアップロードされません。読み込み、プレビュー、ページの抽出、ZIP の作成はブラウザー内で行います。"
        },
        {
          "question": "ページはどうやって指定しますか？",
          "answer": "サムネイルを選択するか、ページ番号や範囲を入力します。例えば 1-3 は 1 ページ目から 3 ページ目までを選びます。手動で入力した有効な順序は維持され、サムネイルで選んだ場合は元のページ順になります。"
        },
        {
          "question": "単一 PDF とページ別 ZIP の違いは？",
          "answer": "単一 PDF は選んだページをひとつのファイルにまとめます。ページ別 ZIP は 1 ページごとに個別の PDF として保存し、ファイル名に元のページ番号を付けます。"
        },
        {
          "question": "一部のページをプレビューできないのはなぜですか？",
          "answer": "ブラウザーのプレビュー機能では正しく描画できない PDF があります。元ファイルを読み取れる場合は、プレビューできなくてもページを取り出せることがあります。"
        }
      ]
    },
    "ko": {
      "title": "온라인 PDF 분할 및 페이지 추출 | Tool4Furry",
      "description": "PDF 페이지를 미리 보고 직접 선택하거나 범위를 입력하세요. 선택한 페이지를 PDF 한 개 또는 개별 페이지를 담은 ZIP으로 저장합니다.",
      "h1": "PDF 분할",
      "intro": "필요한 페이지를 눈으로 확인한 뒤 분할하세요. 선택한 페이지를 한 PDF로 받거나, 각 페이지를 ZIP으로 묶어 받을 수 있습니다.",
      "steps": [
        "**PDF 추가:** 파일을 선택하거나 끌어 놓아 페이지를 미리 보세요.",
        "**페이지 선택:** 썸네일을 클릭하거나 1-3,5와 같이 범위를 입력하세요.",
        "**출력 선택:** 단일 PDF 또는 페이지별 ZIP을 선택하세요.",
        "**추출 및 다운로드:** 추출 또는 ZIP 만들기를 실행하고 결과를 저장하세요."
      ],
      "limitations": [
        "선택된 페이지를 하나의 PDF로 추출하거나 ZIP의 개별 PDF로 내보내십시오.",
        "입력 PDF는 32 MiB, 1,000페이지까지 지원합니다. 암호화되었거나 손상되었거나 읽을 수 없는 파일은 지원하지 않습니다.",
        "PDF 한 개의 출력 한도는 128 MiB입니다. 페이지별 ZIP 내보내기는 선택한 페이지 최대 200개, 출력 전체 96 MiB까지 지원합니다.",
        "잘못된, 중복 또는 아웃 범위 페이지 선택은 거부됩니다.",
        "페이지 미리보기는 로컬에서 렌더링합니다. 일부 페이지는 추출 할 때도 미리보기가 실패할 수 있습니다.",
        "파일은 브라우저에서 처리하며 업로드하거나 영구 저장하지 않습니다. 처리 성능은 기기에 따라 달라집니다."
      ],
      "faq": [
        {
          "question": "PDF 파일이 서버로 업로드되나요?",
          "answer": "아니. 읽기, 미리보기, 추출 및 생성 ZIP 모든 브라우저에서 로컬로 발생."
        },
        {
          "question": "페이지를 어떻게 선택하나요?",
          "answer": "엄지나일을 클릭하거나 페이지 번호와 범위를 입력합니다. 예를 들어, 1 - 3 페이지를 선택 1를 통해 3 . 유효한 수동으로 입력된 순서는 보존됩니다; 엄지나일 선택은 원본 페이지 순서를 따릅니다."
        },
        {
          "question": "단일 PDF와 페이지별 ZIP은 어떻게 다른가요?",
          "answer": "단일 PDF 하나의 문서로 선택한 페이지를 결합합니다. Per-page ZIP는 각 선택된 페이지를 별도 PDF로 저장하며, 파일명에 원본 페이지 번호를 보존합니다."
        },
        {
          "question": "일부 페이지를 미리 볼 수 없는 이유는 무엇인가요?",
          "answer": "일부 문서는 브라우저에서 미리보기를 제대로 렌더링하지 못합니다. 원본 PDF의 구조를 읽을 수 있다면 추출은 가능할 수 있습니다."
        }
      ]
    },
    "es": {
      "title": "Dividir PDF en línea – Extraer páginas en el navegador | Tool4Furry",
      "description": "Elige las páginas de un PDF y extráelas en un documento o en un ZIP con un PDF por página.",
      "h1": "Dividir PDF",
      "intro": "Ver cada página antes de dividir. Elige lo que necesites, luego descarga una PDF o páginas separadas en un ZIP.",
      "steps": [
        "**Añádase un PDF** Seleccione o suelte un PDF para cargar sus previsiones de página.",
        "**Seleccione páginas** Haga clic en miniaturas de la página o introduzca un rango como 1 - 3, 5.",
        "**Elija una salida** Seleccione Single PDF para combinar las páginas elegidas, o Per-page ZIP para guardarlas por separado.",
        "**Generar y descargar** Seleccione Extracto o Crear ZIP, a continuación, descargar el archivo terminado."
      ],
      "limitations": [
        "Extraer páginas seleccionadas en una PDF o exportarlas como PDF individuales en un ZIP.",
        "La entrada se limita a 32 MiB y 1,000 páginas. No se admiten PDFs cifrados, dañados o no legibles.",
        "La salida única PDF se limita a 128 MiB. Por página ZIP soporta hasta 200 páginas seleccionadas y 96 MiB de salida.",
        "Las selecciones de página inválidas, duplicadas o fuera de rango son rechazadas.",
        "Página prevea render localmente. Algunas páginas pueden no tener vista previa incluso cuando la extracción es posible.",
        "Los archivos se procesan localmente en su navegador y no se cargan o almacenan persistentemente. El rendimiento depende de su dispositivo."
      ],
      "faq": [
        {
          "question": "¿Están cargados mis archivos PDF?",
          "answer": "No. Lectura, vista previa, extracción y creación de archivos ZIP todos ocurren localmente en su navegador."
        },
        {
          "question": "¿Cómo puedo seleccionar páginas?",
          "answer": "Haga clic en miniaturas o escriba los números y rangos de página. Por ejemplo, 1 - 3 selecciona páginas 1 a través 3. Se conserva un orden de entrada manual válido; selección de miniaturas sigue el orden de página original."
        },
        {
          "question": "¿Cuál es la diferencia entre Single PDF y Per-page ZIP?",
          "answer": "Single PDF combina páginas seleccionadas en un solo documento. Por página ZIP guarda cada página seleccionada como una página separada PDF, preservando su número de página original en el nombre de archivo."
        },
        {
          "question": "¿Por qué no puedo prever algunas páginas?",
          "answer": "Algunos documentos no pueden ser renderizados correctamente por el motor de vista previa del navegador. La extracción todavía puede funcionar cuando el original PDF puede ser analizado."
        }
      ]
    },
    "pt-BR": {
      "title": "Dividir PDF online e extrair páginas | Tool4Furry",
      "description": "Visualize as páginas, escolha as desejadas ou informe intervalos e baixe um PDF ou ZIP com páginas separadas. O processamento ocorre no navegador.",
      "h1": "Dividir PDF",
      "intro": "Confira cada página antes de separar. Escolha o que precisa e baixe um PDF ou um ZIP com as páginas individuais.",
      "steps": [
        "**Adicionar um PDF** Selecione ou solte um PDF para carregar as prévias da página.",
        "**Selecionar páginas** Clique em miniaturas de páginas ou inserir um intervalo como 1-3,5.",
        "**Escolha uma saída** Selecione PDF único para combinar as páginas escolhidas, ou ZIP por página para salvá-las separadamente.",
        "**Gerar e baixar** Selecione Extrair ou Criar ZIP, e depois baixar o arquivo acabado."
      ],
      "limitations": [
        "Extrair páginas selecionadas em um PDF ou exportá-las como PDFs individuais em um ZIP.",
        "A entrada é limitada a 32 MiB e 1.000 páginas. PDFs criptografados, danificados ou ilegíveis não são suportados.",
        "A saída de PDF única é limitada a 128 MiB. Por página, o ZIP suporta até 200 páginas selecionadas e 96 MiB de saída.",
        "As seleções de páginas inválidas, duplicadas ou fora de alcance são rejeitadas.",
        "As prévias de página são geradas no dispositivo. Algumas páginas podem ser extraídas mesmo quando a prévia falha.",
        "Os arquivos são processados localmente no seu navegador e não são carregados ou armazenados persistentemente."
      ],
      "faq": [
        {
          "question": "Os meus arquivos PDF estão carregados?",
          "answer": "A leitura, a visualização, a extração e a criação de arquivos ZIP acontecem localmente no seu navegador."
        },
        {
          "question": "Como posso selecionar páginas?",
          "answer": "Clique em miniaturas ou introduzir números e intervalos de páginas. Por exemplo, 1-3 seleciona páginas 1 a 3. Uma ordem válida inserida manualmente é preservada; a seleção de miniatura segue a ordem original da página."
        },
        {
          "question": "Qual a diferença entre PDF único e ZIP por página?",
          "answer": "Single PDF combina páginas selecionadas em um documento. Por página, o ZIP salva cada página selecionada como um PDF separado, preservando seu número de página original no nome do arquivo."
        },
        {
          "question": "Porque é que não posso ver algumas páginas?",
          "answer": "Alguns documentos não podem ser renderizados corretamente pelo mecanismo de prévia do navegador. A extração ainda pode funcionar quando o PDF original pode ser analisado."
        }
      ]
    },
    "de": {
      "title": "PDF online teilen und Seiten extrahieren | Tool4Furry",
      "description": "Sieh dir PDF-Seiten in der Vorschau an, wähle einzelne Seiten oder Seitenbereiche und lade ein PDF oder einzelne Seiten als ZIP herunter.",
      "h1": "PDF teilen",
      "intro": "Sieh dir jede Seite an, bevor du das PDF teilst. Wähle die gewünschten Seiten und lade sie als PDF oder ZIP herunter.",
      "steps": [
        "**PDF hinzufügen** Wähle eine PDF-Datei aus oder ziehe sie in den Arbeitsbereich, um die Seitenvorschau zu laden.",
        "**Seiten auswählen** Klicke auf Miniaturansichten oder gib einen Seitenbereich wie 1-3,5 ein.",
        "**Ausgabe wählen** „Ein PDF“ fasst die ausgewählten Seiten zusammen. „Einzelne Seiten als ZIP“ speichert jede Seite separat.",
        "**Erstellen und herunterladen** Klicke auf „Extrahieren“ oder „ZIP erstellen“ und lade dann die fertige Datei herunter."
      ],
      "limitations": [
        "Speichere ausgewählte Seiten als ein PDF oder als einzelne PDFs in einem ZIP.",
        "Die Eingabe ist auf 32 MiB und 1.000 Seiten begrenzt. Verschlüsselte, beschädigte und nicht lesbare PDFs werden nicht unterstützt.",
        "Die Ausgabe als einzelnes PDF ist auf 128 MiB begrenzt. Das ZIP für Einzelseiten unterstützt bis zu 200 Seiten und 96 MiB Ausgabe.",
        "Ungültige oder doppelte Seitennummern und Seiten außerhalb des gültigen Bereichs werden abgelehnt.",
        "Seitenvorschauen werden lokal erstellt. Manche Seiten lassen sich extrahieren, auch wenn ihre Vorschau fehlschlägt.",
        "Dein Browser verarbeitet die Dateien lokal. Sie werden weder hochgeladen noch dauerhaft gespeichert. Die Leistung hängt vom Gerät ab."
      ],
      "faq": [
        {
          "question": "Werden meine PDF-Dateien hochgeladen?",
          "answer": "Nein. Lesen, Vorschau, Extraktion und ZIP-Erstellung finden lokal im Browser statt."
        },
        {
          "question": "Wie wähle ich die Seiten aus?",
          "answer": "Klicke auf Miniaturansichten oder gib Seitenzahlen und Bereiche ein. 1-3 wählt zum Beispiel Seite 1 bis 3. Die gültige Reihenfolge einer manuellen Eingabe bleibt erhalten. Die Miniaturansichten folgen der ursprünglichen Seitenreihenfolge."
        },
        {
          "question": "Wann wähle ich „Ein PDF“ und wann „Einzelne Seiten als ZIP“?",
          "answer": "„Ein PDF“ fasst die Seiten zu einem Dokument zusammen. „Einzelne Seiten als ZIP“ speichert jede Seite als eigenes PDF. Der Dateiname enthält die ursprüngliche Seitennummer."
        },
        {
          "question": "Warum sehe ich für manche Seiten keine Vorschau?",
          "answer": "Einige Dokumente kann der Browser in der Vorschau nicht richtig darstellen. Wenn sich das Original lesen lässt, kann die Extraktion trotzdem funktionieren."
        }
      ]
    },
    "fr": {
      "title": "Scinder un PDF et extraire des pages en ligne | Tool4Furry",
      "description": "Affichez les pages d’un PDF, choisissez celles à extraire et téléchargez le résultat directement dans le navigateur.",
      "h1": "Extraction de pages PDF",
      "intro": "Prévisualisez chaque page, sélectionnez celles qui vous intéressent et téléchargez-les dans un seul PDF ou séparément dans une archive ZIP.",
      "steps": [
        "**Ajouter un PDF** Sélectionnez ou laissez tomber un PDF pour charger ses prévisualisations de page.",
        "**Sélectionner les pages** Cliquez sur les thumbnails de la page ou entrez une plage telle que 1-3,5.",
        "**Choisissez une sortie** Sélectionnez PDF unique pour combiner les pages choisies, ou ZIP par page pour les enregistrer séparément.",
        "**Générer et télécharger** Sélectionnez Extraire ou Créer ZIP, puis téléchargez le fichier fini."
      ],
      "limitations": [
        "Extraire des pages sélectionnées dans un PDF ou les exporter en PDF individuels dans un ZIP.",
        "L’entrée est limitée à 32 MiB et à 1 000 pages. Les fichiers PDF chiffrés, endommagés ou illisibles ne sont pas pris en charge.",
        "Une seule sortie PDF est limitée à 128 MiB. ZIP par page prend en charge jusqu’à 200 pages sélectionnées et 96 MiB de sortie.",
        "Les sélections de pages non valides, dupliquées ou hors de portée sont rejetées.",
        "Les prévisualisations des pages sont rendues localement. Certaines pages peuvent ne pas être prévisualisées même lorsque l’extraction est possible.",
        "Les fichiers sont traités localement dans votre navigateur et ne sont ni envoyés à un serveur ni conservés de façon permanente. Les performances dépendent de votre appareil."
      ],
      "faq": [
        {
          "question": "Mes fichiers PDF sont-ils envoyés à un serveur ?",
          "answer": "La lecture, l’aperçu, l’extraction et la création de fichiers ZIP se font localement dans votre navigateur."
        },
        {
          "question": "Comment puis-je sélectionner les pages ?",
          "answer": "Cliquez sur les miniatures ou entrez les numéros de page et les rangs. Par exemple, 1-3 sélectionne les pages 1 à 3. Un ordre manuellement entré valide est conservé ; la sélection de la miniature suit l’ordre de la page d’origine."
        },
        {
          "question": "Quelle est la différence entre un PDF unique et un ZIP par page ?",
          "answer": "Un seul PDF combine des pages sélectionnées en un seul document. ZIP par page sauvegarde chaque page sélectionnée en PDF séparé, conservant son numéro de page d’origine dans le nom du fichier."
        },
        {
          "question": "Pourquoi je ne peux pas prévisualiser quelques pages ?",
          "answer": "Certains documents ne peuvent pas être rendus correctement par le moteur de prévisualisation du navigateur. L’extraction peut encore fonctionner lorsque le PDF d’origine peut être analysé."
        }
      ]
    }
  },
  "qr-code-generator": {
    "zh-Hant": {
      "title": "免費線上 QR Code 產生器 - 創意樣式與自訂設計 | Tool4Furry",
      "description": "免費線上產生標準與創意 QR Code，支援網址、文字、Wi-Fi、聯絡人等九種內容類型，自訂圖形、定點陣圖樣、漸層、背景與影像半色調，下載 PNG、SVG 或 JPEG。",
      "h1": "QR Code 產生器",
      "intro": "將網址、文字、無線網路、聯絡人等內容製作成專屬 QR Code。從簡潔的標準 QR Code 到富有表現力的線條、幾何圖形、漸層與影像半色調，自由調整圖案、顏色和背景，讓 QR Code 成為設計的一部分。所有產生與編輯操作均在瀏覽器內完成。",
      "steps": [
        "**選擇內容類型：** 輸入網址或文字，也可以填寫 Wi-Fi、聯絡人、電子郵件、電話、簡訊、地理位置或行事曆活動。",
        "**選擇創意風格：** 從標準 QR Code 和多種藝術風格中選擇喜歡的視覺效果。",
        "**自訂設計：** 調整內容圖形、定點陣圖樣、顏色、漸層、背景及編碼引數，透過即時預覽檢視作品。",
        "**檢查並下載：** 參考預覽掃描驗證結果，使用手機確認實際識讀效果，選擇輸出尺寸並下載 PNG、SVG 或 JPEG。"
      ],
      "limitations": [
        "支援網址、文字、Wi-Fi、聯絡人（vCard 3.0）、電子郵件、電話、簡訊、地理位置及行事曆活動九種內容類型。掃描後的具體操作取決於裝置和掃描應用程式。",
        "提供標準 QR Code 與十款創意風格，支援幾何圖形、線條、構成藝術、影像半色調、定點陣圖樣、顏色、漸層及背景定製。不同風格擁有各自適用的編輯引數。",
        "最終編碼內容最多為 2,000 個 UTF-16 程式碼單元，包含內容格式、轉義及序列化產生的字元。實際 QR Code 容量取決於內容、編碼版本和容錯等級。",
        "支援 L、M、Q、H 四種容錯等級、Version 1–40、八種遮罩及靜區調整。提高容錯等級或編碼版本可能增加圖案密度。",
        "支援 128–2400 px 的 PNG、SVG 和 JPEG 輸出，可匯出完整作品或僅 QR Code 圖形。PNG 和 SVG 支援透明背景，JPEG 使用不透明底色。",
        "預覽掃描驗證結果僅供參考。創意圖形、顏色對比、透明背景、輸出尺寸及實際使用環境都可能影響識讀效果。建議在分享或印刷前使用手機測試最終作品。"
      ],
      "faq": [
        {
          "question": "可以免費製作創意 QR Code 嗎？",
          "answer": "可以。目前二維 QR Code 創作功能免費使用，無需賬戶。你可以選擇多種藝術風格，自訂圖形、定點陣圖樣、顏色、漸層和背景，並下載產生結果。"
        },
        {
          "question": "可以產生 Wi-Fi QR Code 和聯絡人名片嗎？",
          "answer": "可以。選擇對應內容類型並填寫資訊即可。Wi-Fi QR Code 支援常見的個人無線網路配置，聯絡人使用 vCard 3.0 格式。實際連線網路或新增聯絡人的操作取決於掃描裝置。請注意，任何獲得 Wi-Fi QR Code 的人都可能讀取其中的網路密碼。"
        },
        {
          "question": "產生的 QR Code 會過期嗎？",
          "answer": "本工具產生的是靜態 QR Code，不依賴 Tool4Furry 的重定向服務，也不會因為停止使用本工具而自動失效。但 QR Code 中包含的網址、網路密碼或其他資訊本身可能發生變化。"
        },
        {
          "question": "為什麼有些創意 QR Code 無法掃描？",
          "answer": "圖形過小、顏色對比不足、定點陣圖樣變化、背景干擾或 QR Code 過於密集，都可能影響掃描。可以嘗試增大輸出尺寸、調整圖形引數、提高對比或採用更容易識別的定點陣圖樣。軟體掃描驗證不能保證所有裝置及環境中的識讀效果。"
        }
      ],
      "headings": {
        "steps": "使用步驟",
        "limitations": "功能與限制",
        "faq": "常見問題"
      }
    },
    "ja": {
      "title": "無料 QR コード作成ツール - デザインもカスタマイズ | Tool4Furry",
      "description": "URL、テキスト、Wi-Fi、連絡先などの QR コードを無料で作成できます。模様、位置検出パターン、グラデーション、背景を調整し、PNG、SVG、JPEG で出力します。",
      "h1": "QR コード作成",
      "intro": "URL、テキスト、Wi-Fi の認証情報、連絡先などから、自分だけの QR コードを作成できます。シンプルな標準タイプのほか、線、幾何模様、グラデーション、画像ハーフトーンなどのスタイルを選べます。模様、色、背景を調整し、ブラウザー内でデザインを仕上げます。",
      "headings": {
        "steps": "使い方",
        "limitations": "対応機能と制限",
        "faq": "よくある質問"
      },
      "steps": [
        "**コンテンツの種類を選ぶ** URL、テキスト、Wi-Fi、連絡先、メール、電話番号、SMS、位置情報、カレンダーの予定から選んで入力します。",
        "**スタイルを選ぶ** 標準 QR コードのほか、さまざまなデザインから選べます。",
        "**デザインを調整する** リアルタイムプレビューを見ながら、本体の模様、位置検出パターン、色、グラデーション、背景、エンコード設定を調整します。",
        "**確認してダウンロードする** 読み取りチェックの結果を参考に、スマートフォンでも読み取れるか確認してください。サイズを選び、PNG、SVG または JPEG をダウンロードします。"
      ],
      "limitations": [
        "URL、テキスト、Wi-Fi、連絡先（vCard 3.0）、メール、電話番号、SMS、位置情報、カレンダーの予定の 9 種類に対応します。読み取り後に利用できる操作は端末やアプリによって異なります。",
        "標準 QR コードと 10 種類のデザインを選べます。幾何模様、線、コンポジション、画像ハーフトーンのほか、位置検出パターン、色、グラデーション、背景を調整できます。設定項目はスタイルによって異なります。",
        "エンコードされる内容は、書式やエスケープ、シリアライズで追加される文字を含め、UTF-16 のコード単位で最大 2,000 です。実際の容量は、内容、バージョン、誤り訂正レベルによって異なります。",
        "誤り訂正レベル L／M／Q／H、バージョン 1〜40、8 種類のマスクに対応し、周囲の余白も調整できます。訂正レベルやバージョンを上げると、模様が細かくなる場合があります。",
        "128〜2,400 ピクセル、PNG／SVG／JPEG で、背景付きの作品全体または QR コード部分だけを書き出せます。PNG と SVG は透明に対応し、JPEG は不透明な背景色を使います。",
        "プレビューの読み取りチェックは目安です。デザイン、コントラスト、透明な背景、出力サイズや使用環境によって読み取りやすさが変わります。共有や印刷の前に、完成した画像をスマートフォンで確認してください。"
      ],
      "faq": [
        {
          "question": "デザイン付きの QR コードは無料で作れますか？",
          "answer": "現在利用できる 2D の作成機能は、アカウント登録なしで無料で使えます。スタイルを選び、模様、位置検出パターン、色、グラデーション、背景を調整して、画像をダウンロードできます。"
        },
        {
          "question": "Wi-Fi や連絡先の QR コードも作れますか？",
          "answer": "該当するコンテンツの種類を選んで情報を入力します。Wi-Fi は一般的な個人用ネットワーク設定、連絡先は vCard 3.0 に対応します。読み取り後の動作は端末によって異なります。Wi-Fi の QR コードを入手した人は、そのパスワードを読み取れる場合があります。"
        },
        {
          "question": "作成した QR コードに有効期限はありますか？",
          "answer": "Tool4Furry のリダイレクトサービスを介さない静的な QR コードを作成します。ツールの利用をやめても QR コードは自動で失効しません。埋め込んだ URL、ネットワークのパスワード、その他の情報自体は変更されたり利用できなくなったりする場合があります。"
        },
        {
          "question": "デザインによって読み取りにくくなるのはなぜですか？",
          "answer": "模様が小さい、コントラストが低い、位置検出パターンが読み取りにくい、背景が目立つ、QR コードの密度が高いなどの理由が考えられます。出力サイズを大きくし、模様やコントラスト、位置検出パターンを調整してみてください。ソフトウェアによるチェックはすべての端末や環境での読み取りを保証するものではありません。"
        }
      ]
    },
    "ko": {
      "title": "무료 온라인 QR 코드 생성기 · 디자인과 배경 편집 | Tool4Furry",
      "description": "URL, 텍스트, Wi-Fi, 연락처 등 아홉 가지 유형을 표준 또는 디자인 QR 코드로 만듭니다. 패턴, 위치 탐지 패턴, 그라데이션과 배경을 편집하고 PNG, SVG, JPEG로 저장하세요.",
      "h1": "QR 코드 생성기",
      "intro": "URL, 텍스트, Wi-Fi 정보와 연락처를 나만의 QR 코드로 만드세요. 표준 코드부터 선, 기하학 패턴, 그라데이션, 이미지 하프톤까지 고르고 도형과 색상, 배경을 브라우저에서 직접 꾸밀 수 있습니다.",
      "headings": {
        "steps": "사용 방법",
        "limitations": "지원된 특징 & 한계",
        "faq": "제품 정보"
      },
      "steps": [
        "**콘텐츠 유형 선택:** URL, 텍스트, Wi-Fi, 연락처, 이메일, 전화번호, SMS, 위치, 일정 중 하나를 입력하세요.",
        "**스타일 선택:** 표준 QR 코드 또는 디자인 스타일을 고르세요.",
        "**디자인 편집:** 미리 보면서 본문 도형, 위치 탐지 패턴, 색상, 그라데이션, 배경과 인코딩 설정을 조정하세요.",
        "**확인 및 다운로드:** 미리보기의 판독 결과를 참고하고 휴대전화로 테스트하세요. 크기를 정한 후 PNG, SVG 또는 JPEG로 저장하세요."
      ],
      "limitations": [
        "지원 9개의 내용 유형: URL, 원본, Wi-Fi, 접촉 vCard 3.0, 이메일, 전화, SMS, 위치 및 달력 사건. 검사 후에 유효한 활동은 장치와 검사 신청에 달려 있습니다.",
        "표준 QR 코드와 10개의 창조적인 작풍을, 기하학 본과 더불어, 선, 구성 예술, 이미지 반돌, customizable finders, 색깔, 윤활제 및 배경 포함합니다. 유효한 디자인 통제는 작풍에 따라 다릅니다.",
        "인코딩된 콘텐츠는 포맷, escaping 및 serialization overhead를 포함하여 2,000 UTF-16 부호 단위에 제한됩니다. 실제적인 QR 수용량은 내용, 버전 및 과실 개정 수준에 달려 있습니다.",
        "L, M, Q 및 H 오류 보정 레벨, 버전 1 - 40, 8 마스크 패턴 및 조정 가능한 조용한 영역을 지원합니다. 더 높은 보정 레벨 또는 버전은 패턴 밀도를 높일 수 있습니다.",
        "가로세로 128~2400픽셀의 PNG, SVG, JPEG로 전체 작품이나 QR 그래픽만 내보낼 수 있습니다. PNG 및 SVG는 투명도를 지원하며 JPEG에는 불투명한 바탕색을 적용합니다.",
        "미리보기 검사 체크는 참고를 위해 제공됩니다. 예술적인 본, 대조, 투명한 배경, 산출 크기 및 진짜 세계 조건은 읽기성에 영향을 미칠 수 있습니다. 공유하거나 인쇄하기 전에 당신의 전화를 가진 마지막 삽화를 시험하십시오."
      ],
      "faq": [
        {
          "question": "디자인을 꾸민 QR 코드를 무료로 만들 수 있나요?",
          "answer": "예. 현재 사용 가능한 모든 2D 생성 기능은 무료이며 계정이 필요하지 않습니다. 여러 가지 예술적 스타일로 선택하여 패턴, 찾기 모양, 색상, 그리스 및 배경을 사용자 정의하고 디자인을 다운로드하십시오."
        },
        {
          "question": "Wi-Fi와 연락처용 QR 코드도 만들 수 있나요?",
          "answer": "예. 적절한 콘텐츠 유형을 선택하고 필요한 정보를 입력합니다. Wi-Fi QR 코드는 일반적인 개인 네트워크 구성을 지원하며 vCard 3.0 를 사용하십시오. 사용 가능한 작업은 스캔 장치에 따라 다릅니다. Wi-Fi QR 코드에 액세스 할 수있는 사람은 암호를 읽을 수 있습니다."
        },
        {
          "question": "생성한 QR 코드는 만료되나요?",
          "answer": "Tool4Furry의 리디렉션 서비스에 의존하지 않는 정적 QR 코드를 생성합니다. 도구를 더 이상 사용하지 않아도 코드가 자동으로 만료되지 않습니다. 코드에 담긴 URL, 네트워크 비밀번호 등은 나중에 바뀌거나 사용할 수 없게 될 수 있습니다."
        },
        {
          "question": "일부 아트 QR 코드를 스캔하기 어려운 이유는 무엇인가요?",
          "answer": "도형이 너무 작거나, 명암 대비가 낮거나, 위치 검출 패턴이 크게 변형되었거나, 배경이 복잡하거나, QR 격자가 너무 촘촘하면 읽기 어려울 수 있습니다. 출력 크기를 늘리거나, 도형을 조정하거나, 대비를 높이거나, 더 잘 인식되는 위치 검출 패턴을 선택해 보세요. 소프트웨어 검사 결과만으로 모든 기기와 환경에서의 인식을 보장할 수는 없습니다."
        }
      ]
    },
    "es": {
      "title": "Generador de códigos QR en línea – Códigos QR personalizados y creativos | Tool4Furry",
      "description": "Genera códigos QR gratis para enlaces, texto, Wi-Fi y más. Personaliza formas, colores y fondos y descarga el resultado en PNG, SVG o JPEG.",
      "h1": "Generador de códigos QR",
      "intro": "Convierte enlaces, texto, datos de Wi-Fi, contactos y mucho más en códigos QR personalizados. Elige un QR sencillo o explora estilos con líneas, formas geométricas, degradados y semitonos. Ajusta los motivos, los colores y el fondo para integrar el QR en tu diseño. Todo se hace en tu navegador.",
      "headings": {
        "steps": "Cómo se usa",
        "limitations": "Compatibilidad y límites",
        "faq": "Preguntas frecuentes"
      },
      "steps": [
        "**Elige el tipo de contenido** Escribe una URL o un texto, o rellena los datos de Wi-Fi, contacto, correo electrónico, teléfono, SMS, ubicación o evento.",
        "**Elige un estilo** Selecciona un código QR estándar o explora los estilos creativos.",
        "**Personaliza tu diseño** Ajusta los motivos, los patrones de posición, los colores, los degradados, el fondo y la codificación con una vista previa en tiempo real.",
        "**Comprueba y descarga** Consulta la lectura orientativa y escanea el diseño con el móvil. Elige el tamaño de salida y descarga un PNG, SVG o JPEG."
      ],
      "limitations": [
        "Admite nueve tipos de contenido: URL, texto, Wi-Fi, contactos (vCard 3.0), correo, teléfono, SMS, ubicaciones y eventos de calendario. Las acciones disponibles tras escanear dependen del dispositivo y de su aplicación de lectura.",
        "Incluye un código QR estándar y diez estilos creativos. Puedes personalizar formas geométricas, líneas, composición, semitonos de imagen, patrones de posición, colores, degradados y fondos. Los controles dependen del estilo.",
        "El contenido codificado admite hasta 2.000 unidades de código UTF-16, incluidos el formato, los escapes y la serialización. La capacidad real depende del contenido, de la versión y del nivel de corrección de errores.",
        "Admite niveles de corrección L, M, Q y H, versiones 1–40, ocho máscaras y un margen de seguridad ajustable. Usar un nivel o una versión más altos puede aumentar la densidad del patrón.",
        "Exporta PNG, SVG o JPEG de 128 a 2400 píxeles. Puedes descargar el diseño completo o solo el código QR. PNG y SVG admiten transparencia; JPEG se compone sobre un fondo opaco.",
        "La lectura de la vista previa es orientativa. El motivo, el contraste, la transparencia, el tamaño de salida y el entorno pueden influir en la lectura. Comprueba el QR final con el móvil antes de compartirlo o imprimirlo."
      ],
      "faq": [
        {
          "question": "¿Puedo crear códigos QR artísticos gratis?",
          "answer": "Sí. Las funciones de creación 2D disponibles son gratuitas y no requieren cuenta. Elige un estilo, personaliza los motivos, los patrones de posición, los colores, los degradados y el fondo, y descarga el diseño."
        },
        {
          "question": "¿Puedo generar códigos QR para Wi-Fi y contactos?",
          "answer": "Sí. Elige el tipo de contenido y completa sus campos. El QR de Wi-Fi admite configuraciones personales habituales. Los contactos usan vCard 3.0. Las acciones dependen del dispositivo de lectura. Cualquiera que acceda al QR de Wi-Fi podría leer su contraseña."
        },
        {
          "question": "¿Caducan los códigos QR?",
          "answer": "Los códigos QR son estáticos y no dependen de un servicio de redirección de Tool4Furry. No caducan automáticamente si dejas de usar la herramienta. La URL, la contraseña u otros datos codificados sí pueden cambiar o dejar de estar disponibles."
        },
        {
          "question": "¿Por qué cuesta escanear algunos códigos QR artísticos?",
          "answer": "Los motivos pequeños, el contraste insuficiente, los patrones de posición modificados, un fondo recargado o una matriz densa pueden dificultar la lectura. Prueba una salida mayor, ajusta las formas, refuerza el contraste o elige patrones de posición más reconocibles. La comprobación por software no garantiza la lectura con cualquier dispositivo o en cualquier entorno."
        }
      ]
    },
    "pt-BR": {
      "title": "Gerador de código QR online gratuito e personalizável | Tool4Furry",
      "description": "Crie códigos QR padrão ou artísticos para URLs, texto, Wi-Fi, contatos e mais. Personalize padrões, marcadores, degradês e fundos e baixe PNG, SVG ou JPEG.",
      "h1": "Gerador de código QR",
      "intro": "Transforme URLs, texto, credenciais de Wi-Fi, contatos e outros dados em códigos QR personalizados. Use desde o padrão simples até linhas, formas geométricas, degradês e imagens em meio-tom. Combine formas, cores e fundos no próprio navegador.",
      "headings": {
        "steps": "Como usar",
        "limitations": "Recursos e limitações",
        "faq": "Perguntas frequentes"
      },
      "steps": [
        "**Escolha um tipo de conteúdo** Introduza um URL ou texto, ou forneça credenciais Wi-Fi, dados de contato, e-mail, telefone, SMS, localização ou informações do evento do calendário.",
        "**Escolha um estilo criativo** Selecione um código QR padrão ou explore diferentes estilos artísticos.",
        "**Personalize o seu projeto** Ajustar os padrões do corpo, as formas do buscador, as cores, os gradientes, os fundos e as configurações de codificação com uma visualização ao vivo.",
        "**Revisão e download** Verifique o resultado da visualização, teste o design com o seu telefone, escolha um tamanho de saída e baixe PNG, SVG ou JPEG."
      ],
      "limitations": [
        "Suporta nove tipos de conteúdo: URLs, texto, Wi-Fi, contatos (vCard 3.0), e-mail, telefone, SMS, locais e eventos de calendário. Ações disponíveis após a digitalização dependem do dispositivo e da aplicação de digitalização.",
        "Inclui um código QR padrão e dez estilos criativos, com padrões geométricos, linhas, arte de composição, meios-tones de imagem, encontradores personalizáveis, cores, gradientes e fundos.",
        "O conteúdo codificado é limitado a 2.000 unidades de código UTF-16, incluindo formatamento, escape e serialização. A capacidade real de QR depende do conteúdo, versão e nível de correção de erro.",
        "Oferece quatro níveis de correção de erros (L, M, Q e H), versões de 1 a 40, oito máscaras e zonas de silêncio ajustáveis. Níveis de correção ou versões mais altos podem aumentar a densidade do código.",
        "Suporta exportações de PNG, SVG e JPEG de 128 a 2400 pixels, incluindo obras de arte completas e saída apenas em QR. PNG e SVG suportam transparência, enquanto o JPEG usa um matado opaco.",
        "Os padrões artísticos, o contraste, os fundos transparentes, o tamanho da saída e as condições do mundo real podem afetar a legibilidade. Teste a arte final com o seu telefone antes de compartilhar ou imprimir."
      ],
      "faq": [
        {
          "question": "Posso criar códigos QR artísticos gratuitamente?",
          "answer": "Sim. Todos os recursos de criação 2D atualmente disponíveis são gratuitos e não exigem conta. Escolha entre vários estilos artísticos, personalize padrões, formas, cores, gradientes e fundos, e baixe seu design."
        },
        {
          "question": "Posso gerar códigos QR Wi-Fi e cartões de contato?",
          "answer": "Sim. Selecione o tipo de conteúdo apropriado e digite as informações necessárias. Códigos QR Wi-Fi suportam configurações comuns de rede pessoal, enquanto os contatos usam vCard 3.0. Ações disponíveis dependem do dispositivo de digitalização. Qualquer pessoa com acesso a um código QR Wi-Fi pode ser capaz de ler sua senha."
        },
        {
          "question": "Os códigos QR gerados expiram?",
          "answer": "Esta ferramenta cria códigos QR estáticos sem depender de um serviço de redirecionamento Tool4Furry. Eles não expiram automaticamente quando você parar de usar a ferramenta. No entanto, o URL codificado, senha de rede ou outras informações podem mudar ou ficar indisponíveis."
        },
        {
          "question": "Por que alguns códigos QR são difíceis de escanear?",
          "answer": "Pequenas formas, contraste insuficiente, padrões de buscador modificados, fundos distraentes ou matrizes QR densas podem afetar a legibilidade. Tente um tamanho de saída maior, configurações de forma diferentes, contraste mais forte ou um padrão de buscador mais reconhecível. Verificações de digitalização do software não podem garantir a legibilidade em todos os dispositivos ou em todos os ambientes."
        }
      ]
    },
    "de": {
      "title": "Kostenloser QR-Code-Generator – individuelle und kreative QR-Codes | Tool4Furry",
      "description": "Erstelle kostenlose Standard- und Design-QR-Codes für URLs, Text, WLAN, Kontakte und mehr. Gestalte Formen, Positionsmuster, Farbverläufe und Hintergründe. Exportiere PNG, SVG oder JPEG.",
      "h1": "QR-Code-Generator",
      "intro": "Erstelle persönliche QR-Codes für URLs, Text, WLAN-Zugangsdaten, Kontakte und mehr. Wähle zwischen schlichten Standard-Codes, ausdrucksstarken Linien, geometrischen Mustern, Farbverläufen und Bildrastern. Passe Formen, Farben und Hintergründe direkt im Browser an dein Design an.",
      "headings": {
        "steps": "So funktioniert’s",
        "limitations": "Funktionen und Grenzen",
        "faq": "Häufige Fragen"
      },
      "steps": [
        "**Inhaltstyp wählen** Gib eine URL oder Text ein. Weitere Typen sind WLAN, Kontakt, E-Mail, Telefon, SMS, Standort und Kalendereintrag.",
        "**Stil wählen** Verwende einen Standard-QR-Code oder probiere die kreativen Stile aus.",
        "**Design anpassen** Ändere Modulformen, Positionsmuster, Farben, Farbverläufe, Hintergrund und Kodierung mit Live-Vorschau.",
        "**Prüfen und herunterladen** Sieh dir das Ergebnis der Vorschauprüfung an und teste den Code mit deinem Handy. Wähle eine Größe und lade PNG, SVG oder JPEG herunter."
      ],
      "limitations": [
        "Unterstützt neun Inhaltstypen: URL, Text, WLAN, Kontakt (vCard 3.0), E-Mail, Telefon, SMS, Standort und Kalendereintrag. Die Aktionen nach dem Scannen hängen vom Gerät und von der App ab.",
        "Ein Standard-QR-Code und zehn kreative Stile bieten geometrische Muster, Linien, Kompositionskunst, Bildraster, Positionsmuster, Farben, Farbverläufe und Hintergründe. Die Einstellungen hängen vom Stil ab.",
        "Der kodierte Inhalt darf einschließlich Formatierung, Maskierung und Serialisierung höchstens 2.000 UTF-16-Codeeinheiten umfassen. Die tatsächliche Kapazität hängt von Inhalt, Version und Fehlerkorrektur ab.",
        "Unterstützt die Stufen L, M, Q und H, die Versionen 1–40, acht Maskenmuster und einstellbare Ruhezonen. Höhere Fehlerkorrektur oder Versionen können zu dichteren Mustern führen.",
        "Exportiert PNG, SVG und JPEG von 128 bis 2.400 Pixeln als vollständiges Design oder nur den QR-Code. PNG und SVG unterstützen Transparenz. JPEG verwendet eine deckende Hintergrundfarbe.",
        "Die Prüfung der Vorschau dient als Orientierung. Muster, Kontrast, Transparenz, Größe und Umgebung können die Lesbarkeit beeinflussen. Teste die endgültige Datei mit deinem Handy, bevor du sie teilst oder druckst."
      ],
      "faq": [
        {
          "question": "Kann ich kreative QR-Codes kostenlos erstellen?",
          "answer": "Ja. Alle derzeit verfügbaren 2D-Funktionen sind kostenlos und erfordern kein Konto. Wähle einen Stil, passe Muster, Positionsmuster, Farben, Verläufe und Hintergrund an und lade das Design herunter."
        },
        {
          "question": "Kann ich WLAN-QR-Codes und Kontaktkarten erstellen?",
          "answer": "Ja. Wähle den passenden Inhaltstyp und fülle die Angaben aus. WLAN-QR-Codes unterstützen gängige private Netzwerke, Kontakte verwenden vCard 3.0. Die Aktionen hängen vom Scanner ab. Wer den WLAN-Code erhält, kann unter Umständen das Passwort lesen."
        },
        {
          "question": "Laufen erstellte QR-Codes ab?",
          "answer": "Das Tool erzeugt statische QR-Codes ohne Weiterleitungsdienst von Tool4Furry. Sie laufen nicht automatisch ab. Eine kodierte URL, ein WLAN-Passwort oder andere enthaltene Daten können sich jedoch ändern oder nicht mehr verfügbar sein."
        },
        {
          "question": "Warum lassen sich manche kreativen QR-Codes schwer scannen?",
          "answer": "Kleine Formen, schwacher Kontrast, veränderte Positionsmuster, auffällige Hintergründe oder dichte QR-Matrizen können das Scannen erschweren. Versuche eine größere Ausgabe, andere Formen, stärkeren Kontrast oder ein besser erkennbares Positionsmuster. Softwareprüfungen garantieren keine Lesbarkeit auf allen Geräten und unter allen Bedingungen."
        }
      ]
    },
    "fr": {
      "title": "Générateur gratuit de QR codes personnalisés et créatifs en ligne | Tool4Furry",
      "description": "Créez des QR codes pour neuf types de contenu. Personnalisez les motifs, les repères, les dégradés et l’arrière-plan, puis exportez en PNG, SVG ou JPEG.",
      "h1": "Générateur de QR codes",
      "intro": "Transformez une URL, du texte, des identifiants Wi-Fi, des coordonnées ou d’autres informations en QR code personnalisé. Choisissez un code standard ou explorez des lignes, des motifs géométriques, des dégradés et des images en demi-teintes. Ajustez les formes, les couleurs et l’arrière-plan directement dans votre navigateur.",
      "headings": {
        "steps": "Mode d’emploi",
        "limitations": "Fonctionnalités prises en charge et limites",
        "faq": "Questions fréquentes"
      },
      "steps": [
        "**Choisir le type de contenu** Saisissez une URL ou un texte, des identifiants Wi-Fi, les coordonnées d’un contact, un e-mail, un numéro de téléphone, un SMS, un lieu ou un événement de calendrier.",
        "**Choisir un style** Sélectionnez un QR code standard ou explorez les styles créatifs.",
        "**Personnaliser le visuel** Ajustez le motif principal, les repères, les couleurs, les dégradés, l’arrière-plan et les paramètres d’encodage. Vérifiez le résultat dans l’aperçu en direct.",
        "**Tester et télécharger** Consultez le résultat du test logiciel, essayez de scanner le QR code avec votre téléphone, choisissez une taille et téléchargez le fichier en PNG, SVG ou JPEG."
      ],
      "limitations": [
        "Neuf types de contenu sont pris en charge : URL, texte, Wi-Fi, contacts (vCard 3.0), e-mail, téléphone, SMS, localisation et événements de calendrier. Les actions proposées après la lecture dépendent de l’appareil et de l’application.",
        "Un QR code standard et dix styles créatifs sont proposés : motifs géométriques, lignes, composition, images en demi-teintes, repères personnalisables, couleurs, dégradés et arrière-plans. Les réglages disponibles varient selon le style.",
        "Le contenu encodé est limité à 2 000 unités de code UTF-16, formatage, échappement et sérialisation compris. La capacité réelle du QR code dépend du contenu, de la version et du niveau de correction d’erreurs.",
        "Les niveaux de correction d’erreurs L, M, Q et H, les versions 1 à 40, les huit masques et les marges silencieuses réglables sont pris en charge. Augmenter le niveau de correction ou la version peut densifier le motif.",
        "Export en PNG, SVG et JPEG de 128 à 2400 pixels, pour la composition complète ou le QR code seul. Le PNG et le SVG prennent en charge la transparence. Le JPEG utilise un fond opaque.",
        "Le test logiciel est indicatif. Les motifs, le contraste, la transparence, la taille et les conditions réelles peuvent affecter la lecture. Testez le résultat avec votre téléphone avant de le partager ou de l’imprimer."
      ],
      "faq": [
        {
          "question": "Puis-je créer des QR codes artistiques gratuitement ?",
          "answer": "Oui. Toutes les fonctions de création 2D actuellement disponibles sont gratuites et accessibles sans compte. Vous pouvez choisir un style, ajuster les motifs, les repères, les couleurs, les dégradés et l’arrière-plan, puis télécharger votre création."
        },
        {
          "question": "Puis-je créer des QR codes Wi-Fi et des fiches de contact ?",
          "answer": "Oui. Choisissez le type de contenu et renseignez les informations. Les QR codes Wi-Fi prennent en charge les configurations courantes des réseaux personnels. Les contacts utilisent le format vCard 3.0. Les actions proposées dépendent de l’appareil. Toute personne possédant le QR code Wi-Fi peut en lire le mot de passe."
        },
        {
          "question": "Les QR codes générés expirent-ils ?",
          "answer": "L’outil crée des QR codes statiques qui ne dépendent d’aucun service de redirection Tool4Furry. Ils n’expirent pas automatiquement lorsque vous cessez d’utiliser l’outil. L’URL, le mot de passe du réseau ou les autres informations encodées peuvent toutefois changer ou devenir indisponibles."
        },
        {
          "question": "Pourquoi certains QR codes artistiques sont-ils difficiles à scanner ?",
          "answer": "Des motifs trop petits, un contraste faible, des repères modifiés, un arrière-plan chargé ou une grille dense peuvent gêner la lecture. Essayez une taille plus grande, d’autres paramètres de forme, un meilleur contraste ou des repères plus faciles à reconnaître. Un test logiciel ne garantit pas la lecture sur tous les appareils ni dans toutes les conditions."
        }
      ]
    }
  },
  "regex-tester": {
    "zh-Hant": {
      "title": "線上正規表示式測試工具 - 比對、取代與擷取文字 | Tool4Furry",
      "description": "線上測試 JavaScript 正規表示式，即時檢視文字比對、擷取群組和替換結果，支援內容提取、測試案例、表示式解釋、結構圖及語法速查。無需上傳文字。",
      "h1": "正規表示式測試器",
      "intro": "從文字中查詢符合條件的內容，批次替換文字，或者提取電子郵件地址、網址、數字等資訊。透過即時比對、表示式解釋和內建示例，輕鬆測試和理解正規表示式，也可以使用測試案例驗證比對規則是否符合預期。",
      "steps": [
        "**輸入正規表示式：** 編寫需要測試的表示式，或者從內建示例開始，瞭解常見比對規則。",
        "**新增測試文字：** 貼上、編輯或匯入本機文字，檢視即時比對高亮及對應結果。",
        "**選擇操作：** 根據需要查詢比對、替換文字、提取內容或執行測試案例，並調整相關比對選項。",
        "**檢視與儲存結果：** 檢查比對內容、擷取群組及表示式解釋，複製結果或下載替換與提取檔案。"
      ],
      "limitations": [
        "使用瀏覽器原生 JavaScript RegExp 引擎，支援普通及命名擷取群組、斷言、反向參照和瀏覽器支援的比對標誌。與其他正則引擎的語法及行為可能不同。",
        "支援即時比對、字串替換、內容提取及測試案例。替換結果可下載為 TXT，提取結果支援 TXT、JSON 和 CSV。",
        "正規表示式、測試文字和替換表示式分別支援最多 16 Ki、2 Mi 和 64 Ki UTF-16 程式碼單元。本機 UTF-8 檔案匯入上限為 8 MiB，解碼後仍受測試文字預算限制。",
        "最多保留 10,000 條比對記錄，並受累計擷取資料與掃描預算限制。替換及提取輸出最多為 16 Mi UTF-16 程式碼單元。超限或部分結果會明確提示。",
        "提供表示式解釋、結構圖及語法速查。複雜表示式可能超出解釋或結構圖預算，圖形僅用於理解語法結構，不代表引擎的實際執行路徑。",
        "正則執行在獨立 Worker 中完成，預設執行時限為 1.5 秒，超時任務會被終止。所有文字均在瀏覽器內處理，不上傳或由本站持久儲存。"
      ],
      "faq": [
        {
          "question": "正規表示式可以用來做什麼？",
          "answer": "正規表示式可以根據特定規則查詢文字，例如查詢數字、提取電子郵件地址和網址、識別記錄欄位、清理空格或批次替換文字。"
        },
        {
          "question": "不熟悉正規表示式，也可以使用這個工具嗎？",
          "answer": "可以。從內建示例開始，觀察測試文字中的比對高亮及結果。工具提供簡短解釋、詳細結構圖和語法速查，幫助你理解並調整表示式。"
        },
        {
          "question": "可以提取文字中的電子郵件地址、網址或其他內容嗎？",
          "answer": "可以。選擇提取內容模式，輸入對應表示式，即可提取完整比對或指定擷取群組。支援去重、自訂文字分隔符，以及 TXT、JSON 和 CSV 匯出。"
        },
        {
          "question": "為什麼有些正規表示式會執行超時？",
          "answer": "複雜的比對規則可能需要大量回溯計算。工具使用獨立 Worker 和執行時限，在超時時終止任務。可以嘗試簡化表示式、縮短測試文字或調整執行設定。"
        }
      ]
    },
    "ja": {
      "title": "オンライン正規表現テスター - JavaScript のマッチと置換 | Tool4Furry",
      "description": "JavaScript の正規表現をリアルタイムでテストします。キャプチャグループの確認、置換のプレビュー、文字列の抽出、テストケース、構文の解説に対応し、アップロードは不要です。",
      "h1": "正規表現テスター",
      "intro": "テキストのパターンを見つけたり、マッチした内容を置換したり、メールアドレス、URL、数値などを抽出したりできます。リアルタイムのハイライト、構文解説、サンプル、テストケースで正規表現の動作を確認できます。",
      "steps": [
        "**正規表現を入力する** 独自のパターンを記述するか、一般的なマッチングルールを探索する組み込み例で開始します。",
        "**テストテキストの追加** ローカルテキストファイルを貼り付け、編集、またはインポートして、ハイライトされたマッチと対応する結果が表示されます。",
        "**操作を選択してください** マッチを見つけ、テキストを交換し、コンテンツを抽出したり、テストケースを実行したりします。必要に応じてマッチングオプションを調整します。",
        "**結果の見直しと保存** マッチ、グループとパターンの説明を調べ、結果をコピーするか、置換や抽出ファイルをダウンロードします。"
      ],
      "limitations": [
        "ブラウザーの JavaScript RegExp エンジンを使用します。キャプチャグループ、名前付きグループ、アサーション、後方参照、対応するフラグを利用できます。他の正規表現エンジンとは構文や動作が異なる場合があります。",
        "リアルタイムのマッチ確認、文字列の置換、テキストの抽出、テストケースに対応します。置換結果は TXT、抽出結果は TXT、JSON、CSV で保存できます。",
        "UTF-16 のコード単位で、パターンは 16 Ki、テスト用テキストは 2 Mi、置換式は 64 Ki までです。UTF-8 のテキストファイルは 8 MiB 以下で、デコード後もテキストの上限内に収まる必要があります。",
        "キャプチャの合計サイズと検索範囲の制限に応じて、最大 10,000 件のマッチを保持します。置換・抽出結果は UTF-16 のコード単位で 16 Mi までです。結果が部分的、または上限を超えている場合は、その旨を表示します。",
        "パターンの解説、構造図、構文リファレンスを利用できます。複雑なパターンは解説や図の上限を超える場合があります。構造図は構文を示すもので、エンジンがたどる実行経路を示すものではありません。",
        "正規表現は別の Worker で実行され、既定で 1.5 秒の制限があります。制限を超えた処理は終了します。テキストはブラウザー内で処理し、サイトへのアップロードや永続的な保存は行いません。"
      ],
      "faq": [
        {
          "question": "正規表現はどんなときに使いますか？",
          "answer": "決まったパターンに合うテキストを探すときに使います。数値の検索、メールアドレスや URL の抽出、ログの項目の特定、余分な空白の削除や文字列の置換に利用できます。"
        },
        {
          "question": "正規表現が初めてでも使えますか？",
          "answer": "内蔵サンプルを使って、ハイライトされる箇所やマッチ結果を確認できます。短い解説、構造図、構文のリファレンスを見ながらパターンを理解し、調整できます。"
        },
        {
          "question": "メールアドレスや URL などを抽出できますか？",
          "answer": "抽出モードでパターンを指定すると、マッチ全体または選んだキャプチャグループを抽出します。重複の削除、区切りの指定、TXT、JSON、CSV への書き出しにも対応します。"
        },
        {
          "question": "正規表現がタイムアウトするのはなぜですか？",
          "answer": "複雑なパターンでは、バックトラッキングに時間がかかる場合があります。ツールは別の Worker で実行し、制限時間を超えた処理を終了します。パターンを単純にする、入力を短くする、実行設定を変更するなどの方法をお試しください。"
        }
      ]
    },
    "ko": {
      "title": "온라인 JavaScript 정규 표현식 테스트 및 치환 | Tool4Furry",
      "description": "JavaScript 정규 표현식의 일치 결과, 캡처 그룹, 치환 미리보기, 텍스트 추출, 테스트 사례, 설명 및 구문 참고 자료를 업로드 없이 사용하세요.",
      "h1": "정규 표현식 테스터",
      "intro": "텍스트 패턴을 찾고 일치하는 부분을 바꾸거나 이메일 주소, URL, 숫자 등을 추출하세요. 실시간 강조, 설명과 예제를 살펴보고 테스트 사례로 검증할 수 있습니다.",
      "steps": [
        "**정규 표현식 입력:** 패턴을 작성하거나 기본 예제로 일반적인 일치 규칙을 살펴보세요.",
        "**테스트 텍스트 추가:** 텍스트를 붙여 넣거나 편집하거나 파일에서 가져와 일치 부분과 결과를 확인하세요.",
        "**작업 선택:** 일치 찾기, 치환, 추출 또는 테스트 실행을 고르고 필요한 일치 옵션을 설정하세요.",
        "**확인 및 저장:** 일치, 캡처 그룹과 패턴 설명을 본 다음 결과를 복사하거나 치환 및 추출 파일을 내려받으세요."
      ],
      "limitations": [
        "브라우저의 네이티브 JavaScript RegExp 엔진을 사용하여 일반 및 캡처 그룹, assertions, backreferences 및 지원 플래그를 포함하여. Syntax 및 행동은 다른 regex 엔진과 다를 수 있습니다.",
        "라이브 매칭, 문자열 교체, 텍스트 추출 및 테스트 케이스를 지원합니다. 교체 결과는 TXT로 다운로드 할 수 있으며 추출은 TXT, JSON 및 CSV를 지원합니다.",
        "정규식, 테스트 텍스트, 대체식에는 각각 UTF-16 코드 단위 16 Ki, 2 Mi, 64 Ki까지 입력할 수 있습니다. 기기에 있는 UTF-8 파일은 8 MiB 이하여야 하고, 디코딩한 문자 수도 해당 한도 안에 들어야 합니다.",
        "일치 기록은 10,000개까지 보관하며 캡처 데이터 총량과 검색 처리 한도도 적용합니다. 대체와 추출 결과는 UTF-16 코드 단위 16 Mi까지 지원합니다. 결과가 일부만 표시되거나 한도를 넘으면 알립니다.",
        "패턴 설명, 구조 다이어그램 및 구문 참조가 포함되어 있습니다. 복잡한 패턴은 설명 또는 다이어그램 예산을 초과 할 수 있습니다. 다이어그램은 엔진의 실제 실행 경로보다는 구문 구조를 보여줍니다.",
        "정규 표현식은 기본 실행 마감일1.5 초로 별도의 작업자에서 실행됩니다. 타임 아웃 작업은 종료됩니다. 모든 텍스트는 사이트로 업로드 또는 영구 저장하지 않고 브라우저에서 로컬로 처리됩니다."
      ],
      "faq": [
        {
          "question": "정규식은 어디에 쓰이나요?",
          "answer": "정규 표현식은 특정 패턴을 따르는 텍스트를 찾습니다. 일반적인 용도에는 숫자, 이메일 주소 및 URL 추출, 로그 필드 식별, 추가 공백 제거 및 텍스트 교환이 포함됩니다."
        },
        {
          "question": "정규식을 몰라도 이 도구를 쓸 수 있나요?",
          "answer": "예. 내장 예제로 시작하고 강조 표시된 일치와 결과를 관찰하십시오. 간략한 설명, 구조 도표 및 구문 참조는 당신이 패턴을 이해하고 수정하는 데 도움이됩니다."
        },
        {
          "question": "텍스트에서 이메일 주소, URL 등을 추출할 수 있나요?",
          "answer": "예. 추출 모드에서 패턴을 입력하면 일치한 전체 텍스트 또는 선택한 캡처 그룹을 추출할 수 있습니다. 중복 제거, 사용자 지정 구분자, TXT·JSON·CSV 내보내기를 지원합니다."
        },
        {
          "question": "일부 정규식이 실행 시간 한도를 초과하는 이유는 무엇인가요?",
          "answer": "복잡한 패턴은 광범위한 백트랙킹을 요구할 수 있습니다. 이 도구는 별도의 작업자 및 실행 마감일을 사용하여 타임 아웃 작업을 종료합니다. 패턴을 단순화하고 입력을 단축하거나 실행 설정을 조정하십시오."
        }
      ]
    },
    "es": {
      "title": "Probador de expresiones regulares en línea – Comprobar, buscar y reemplazar texto | Tool4Furry",
      "description": "Prueba expresiones regulares, busca coincidencias, reemplaza y extrae texto.",
      "h1": "Probador de expresiones regulares",
      "intro": "Encuentra patrones en un texto, reemplaza coincidencias o extrae datos como correos, URL y números. Prueba expresiones regulares con resaltado en tiempo real, explicaciones, ejemplos y casos de prueba.",
      "steps": [
        "**Introduzca una expresión regular** Escribe tu propio patrón o comienza con un ejemplo integrado para explorar reglas comunes de juego.",
        "**Agregar texto de prueba** Pruebe, edite o importe un archivo de texto local para ver partidos destacados y resultados correspondientes.",
        "**Elija una operación** Encontrar coincidencias, reemplazar texto, extraer contenido o ejecutar casos de prueba. Ajustar opciones de emparejamiento según sea necesario.",
        "**Revisar y guardar resultados** Inspeccione partidos, grupos de captura y explicaciones de patrón, luego copie resultados o descargue archivos de sustitución y extracción."
      ],
      "limitations": [
        "Usa el motor RegExp de JavaScript del navegador, con grupos de captura con o sin nombre, aserciones, referencias inversas y las opciones compatibles. La sintaxis y el comportamiento pueden diferir de los de otros motores.",
        "Admite coincidencias en tiempo real, reemplazos, extracción y casos de prueba. Los reemplazos se descargan como TXT, y los datos extraídos como TXT, JSON o CSV.",
        "El patrón, el texto de prueba y la expresión de reemplazo admiten hasta 16 Ki, 2 Mi y 64 Ki unidades de código UTF-16, respectivamente. Los archivos locales UTF-8 admiten hasta 8 MiB y el texto decodificado debe ajustarse al límite correspondiente.",
        "Conserva hasta 10.000 coincidencias, sujeto a los límites de captura acumulada y de búsqueda. Los resultados de reemplazo y extracción admiten hasta 16 Mi unidades de código UTF-16. Se indican los resultados parciales o que superan los límites.",
        "Incluye explicaciones, diagramas estructurales y una referencia de sintaxis. Los patrones complejos pueden superar los límites de las explicaciones o los diagramas. Los diagramas muestran la estructura sintáctica, no la ejecución real del motor.",
        "Las expresiones regulares se ejecutan en un Worker independiente con un límite predeterminado de 1,5 segundos. Se detienen las tareas que superan el límite. El texto se procesa en tu navegador y el sitio no lo sube ni lo guarda de forma permanente."
      ],
      "faq": [
        {
          "question": "¿Para qué se pueden usar expresiones regulares?",
          "answer": "Las expresiones regulares encuentran texto que sigue un patrón particular. Los usos comunes incluyen encontrar números, extraer direcciones de correo electrónico y URL, identificar campos de registro, eliminar espacios adicionales y reemplazar texto."
        },
        {
          "question": "¿Puedo usar esta herramienta sin conocer expresiones regulares?",
          "answer": "Sí. Comience con un ejemplo incorporado y observe los partidos y resultados destacados. Breves explicaciones, diagramas estructurales y referencias de sintaxis le ayudan a entender y modificar patrones."
        },
        {
          "question": "¿Puedo extraer direcciones de correo electrónico, URL u otro contenido del texto?",
          "answer": "Sí. Elija modo Extracto e introduzca un patrón adecuado para extraer partidos completos o grupos seleccionados de captura. La herramienta admite la deduplicación, separadores de texto personalizados y las exportaciones TXT JSON o CSV."
        },
        {
          "question": "¿Por qué algunas expresiones regulares pasan el tiempo fuera?",
          "answer": "Los patrones complejos pueden requerir un retroceso extenso. La herramienta utiliza un Trabajador separado y un plazo de ejecución para terminar las tareas de timed-out. Trate de simplificar el patrón, acortar la entrada o ajustar la configuración de ejecución."
        }
      ]
    },
    "pt-BR": {
      "title": "Testador de expressões regulares online | Tool4Furry",
      "description": "Teste expressões regulares JavaScript em tempo real, com grupos de captura, prévia de substituição, extração, casos de teste e referência de sintaxe.",
      "h1": "Testador de regex",
      "intro": "Encontre padrões no texto, substitua trechos ou extraia e-mails, URLs e números. Explore expressões regulares com destaque em tempo real, explicações e exemplos. Você também pode validar padrões com casos de teste.",
      "steps": [
        "**Introduza uma expressão regular** Escreva seu próprio padrão ou comece com um exemplo incorporado para explorar regras comuns de correspondência.",
        "**Adicionar texto de teste** Pegar, editar ou importar um arquivo de texto local para ver correspondências destacadas e resultados correspondentes.",
        "**Escolha uma operação** Encontrar correspondências, substituir texto, extrair conteúdo ou executar casos de teste. Ajustar as opções de correspondência conforme necessário.",
        "**Revisão e armazenamento de resultados** Inspectar correspondências, capturar grupos e explicações de padrões, depois copiar os resultados ou baixar arquivos de substituição e extracção."
      ],
      "limitations": [
        "Usa o mecanismo JavaScript RegExp nativo do navegador, com grupos de captura comuns e nomeados, asserções, referências a grupos e flags compatíveis. A sintaxe e o comportamento podem ser diferentes de outros mecanismos de expressões regulares.",
        "Suporta a combinação ao vivo, substituição de string, extração de texto e casos de teste. Os resultados de substituição podem ser baixados como TXT, enquanto a extração suporta TXT, JSON e CSV.",
        "Os limites para padrões, texto de teste e expressões de substituição são, respectivamente, 16 Ki, 2 Mi e 64 Ki de unidades de código UTF-16. Arquivos UTF-8 importados podem ter até 8 MiB e também precisam respeitar o limite para o texto decodificado.",
        "Mantém até 10.000 registros de correspondência, sujeitos aos limites acumulados de capturas e busca. A saída de substituição e extração é limitada a 16 Mi de unidades de código UTF-16. Resultados parciais ou acima do limite recebem uma indicação.",
        "Inclui explicações de padrões, diagramas estruturais e referências de sintaxe. Padrões complexos podem exceder os limites de explicação ou diagrama. Os diagramas ilustram a estrutura da sintaxe e não representam a execução do mecanismo.",
        "As expressões regulares são executadas em um Worker separado com um prazo de execução padrão de 1,5 segundos. As tarefas temporizadas são terminadas. Todo o texto é processado localmente no seu navegador sem carregamentos ou armazenamento persistente pelo site."
      ],
      "faq": [
        {
          "question": "Para que podem ser usadas expressões regulares?",
          "answer": "Expressões regulares encontram texto que segue um padrão específico. Usos comuns incluem encontrar números, extrair endereços de e-mail e URLs, identificar campos de registro, remover espaços extras e substituir texto."
        },
        {
          "question": "Posso usar esta ferramenta sem saber expressões regulares?",
          "answer": "Sim. Comece com um exemplo incorporado e observe as correspondências e resultados destacados. Explicações breves, diagramas estruturais e referências de sintaxe ajudam a entender e modificar padrões."
        },
        {
          "question": "Posso extrair endereços de e-mail, URLs ou outro conteúdo do texto?",
          "answer": "Sim. Escolha o modo Extrair e insira um padrão adequado para extrair correspondências completas ou grupos de captura selecionados. A ferramenta suporta deduplicação, separadores de texto personalizados e exportações de TXT, JSON ou CSV."
        },
        {
          "question": "Por que algumas expressões regulares passam o tempo?",
          "answer": "Os padrões complexos podem exigir uma extensa retrocessão. A ferramenta usa um Worker separado e um prazo de execução para terminar tarefas agotadas. Tente simplificar o padrão, reduzir a entrada ou ajustar as configurações de execução."
        }
      ]
    },
    "de": {
      "title": "Regex-Tester online – Text finden, ersetzen und extrahieren | Tool4Furry",
      "description": "Teste reguläre Ausdrücke für JavaScript mit Live-Treffern, Gruppen, Ersetzungsvorschau, Testfällen, Erläuterungen und Syntaxreferenz. Die Daten bleiben im Browser.",
      "h1": "Regex-Tester",
      "intro": "Finde Muster in Texten, ersetze Treffer oder extrahiere E-Mail-Adressen, URLs und Zahlen. Nutze Live-Hervorhebung, Erklärungen und Beispiele, um reguläre Ausdrücke mit eigenen Testfällen zu prüfen.",
      "steps": [
        "**Regulären Ausdruck eingeben** Schreibe ein eigenes Muster oder probiere die Suchregeln mit einem integrierten Beispiel aus.",
        "**Testtext hinzufügen** Füge Text ein, bearbeite ihn oder importiere eine lokale Textdatei, um markierte Treffer und Ergebnisse zu sehen.",
        "**Aktion wählen** Finde Treffer, ersetze Text, extrahiere Inhalte oder führe Testfälle aus. Passe die Suchoptionen bei Bedarf an.",
        "**Prüfen und speichern** Sieh Treffer, Erfassungsgruppen und Erklärungen an. Kopiere die Ergebnisse oder lade Ersetzung und Extraktion als Datei herunter."
      ],
      "limitations": [
        "Verwendet die JavaScript-RegExp-Engine des Browsers einschließlich normaler und benannter Erfassungsgruppen, Positionsprüfungen, Rückverweisen und unterstützten Flags. Syntax und Verhalten können von anderen Regex-Engines abweichen.",
        "Bietet Live-Suche, Ersetzung, Textextraktion und Testfälle. Ersetzungen können als TXT gespeichert werden, Extraktionen als TXT, JSON oder CSV.",
        "Muster, Testtext und Ersetzung sind auf 16 Ki, 2 Mi beziehungsweise 64 Ki UTF-16-Codeeinheiten begrenzt. UTF-8-Importe dürfen höchstens 8 MiB groß sein und müssen dekodiert das Textlimit einhalten.",
        "Behält bis zu 10.000 Treffer unter Berücksichtigung der Limits für Gruppeninhalte und Suche. Ersetzungs- und Extraktionsergebnisse sind auf 16 Mi UTF-16-Codeeinheiten begrenzt. Teilresultate und Limitüberschreitungen werden angezeigt.",
        "Erklärt Muster mit Syntaxdiagrammen und Referenzen. Komplexe Muster können die Grenzen für Erklärung und Diagramm überschreiten. Diagramme erklären die Syntaxstruktur und bilden den tatsächlichen Ausführungspfad nicht ab.",
        "Reguläre Ausdrücke laufen in einem separaten Worker. Das Standard-Zeitlimit beträgt 1,5 Sekunden. Aufgaben über diesem Limit werden beendet. Texte bleiben ohne Upload oder dauerhafte Speicherung im Browser."
      ],
      "faq": [
        {
          "question": "Wofür kann ich reguläre Ausdrücke verwenden?",
          "answer": "Sie finden Text, der zu einem Muster passt. Damit kannst du Zahlen suchen, E-Mail-Adressen und URLs extrahieren, Felder in Protokollen finden, überflüssigen Leerraum entfernen oder Text ersetzen."
        },
        {
          "question": "Kann ich das Tool ohne Regex-Kenntnisse verwenden?",
          "answer": "Ja. Starte mit einem Beispiel und prüfe die hervorgehobenen Treffer. Kurze Erklärungen, Diagramme und die Syntaxreferenz helfen beim Verstehen und Anpassen."
        },
        {
          "question": "Kann ich E-Mail-Adressen, URLs oder andere Inhalte aus Text extrahieren?",
          "answer": "Ja. Wähle „Extrahieren“ und gib ein passendes Muster ein. Du kannst alle Treffer oder einzelne Erfassungsgruppen extrahieren, Duplikate entfernen, Trennzeichen ändern und als TXT, JSON oder CSV exportieren."
        },
        {
          "question": "Warum überschreiten manche regulären Ausdrücke das Zeitlimit?",
          "answer": "Komplexe Muster können sehr viele Möglichkeiten durchsuchen. Ein separater Worker beendet Aufgaben nach Ablauf des Zeitlimits. Versuche ein einfacheres Muster, weniger Testtext oder andere Ausführungseinstellungen."
        }
      ]
    },
    "fr": {
      "title": "Tester des expressions régulières en ligne | Tool4Furry",
      "description": "Testez un motif sur votre texte, inspectez les correspondances et leurs groupes, puis essayez les fonctions de remplacement ou d’extraction.",
      "h1": "Testeur d’expressions régulières",
      "intro": "Recherchez des motifs dans un texte, remplacez les correspondances ou extrayez des e-mails, des URL et des nombres. Testez vos expressions régulières avec la surbrillance, les explications, les exemples intégrés et les cas de test.",
      "steps": [
        "**Entrez une expression régulière** Écrivez votre propre modèle ou commencez par un exemple intégré pour explorer les règles communes de correspondance.",
        "**Ajouter du texte de test** Passez, modifiez ou importez un fichier texte local pour voir les correspondances mises en évidence et les résultats correspondants.",
        "**Choisissez une opération** Trouver des correspondances, remplacer du texte, extraire du contenu ou exécuter des cas d’essai. Ajustez les options de correspondance selon les besoins.",
        "**Révision et sauvegarde des résultats** Inspectez les correspondances, capturez les groupes et les explications des modèles, puis copiez les résultats ou téléchargez des fichiers de remplacement et d’extraction."
      ],
      "limitations": [
        "Utilise le moteur RegExp JavaScript natif du navigateur, y compris les groupes de capture ordinaires et nommés, les affirmations, les références et les drapeaux pris en charge. La syntaxe et le comportement peuvent différer des autres moteurs regex.",
        "Prend en charge la correspondance en direct, le remplacement des chaînes, l’extraction de texte et les cas d’essai. Les résultats de remplacement peuvent être téléchargés sous forme de TXT, tandis que l’extraction prend en charge TXT, JSON et CSV.",
        "Les modèles, le texte d’essai et les expressions de remplacement prennent en charge respectivement jusqu’à 16 unités de code UTF-16 Ki, 2 Mi et 64 Ki. Les importations locales de fichiers UTF-8 sont limitées à 8 MiB et doivent également correspondre au budget du texte décodé.",
        "Conserve jusqu’à 10 000 enregistrements de correspondance, sous réserve des données de capture cumulées et des budgets de numérisation. Les sorties de remplacement et d’extraction sont limitées à 16 unités de code UTF-16 Mi. Des résultats partiels ou dépassant le budget sont clairement indiqués.",
        "Inclut les explications des modèles, les diagrammes structurels et les références de syntaxe. Les modèles complexes peuvent dépasser les budgets d’explication ou de diagramme. Les diagrammes illustrent la structure de la syntaxe plutôt que le chemin d’exécution réel du moteur.",
        "Les expressions régulières s’exécutent dans un Worker distinct, avec un délai maximal par défaut de 1,5 seconde. Toute tâche qui dépasse ce délai est arrêtée. Le texte est traité localement dans votre navigateur, sans envoi à un serveur ni stockage permanent par le site."
      ],
      "faq": [
        {
          "question": "À quoi les expressions régulières peuvent- elles servir ?",
          "answer": "Les expressions régulières trouvent un texte qui suit un modèle particulier. Les utilisations courantes comprennent la recherche de numéros, l’extraction d’adresses e-mail et d’URL, l’identification de champs de journaux, la suppression d’espaces supplémentaires et le remplacement du texte."
        },
        {
          "question": "Puis-je utiliser cet outil sans connaître les expressions régulières ?",
          "answer": "- Oui, c’est vrai. Commencez par un exemple intégré et observez les correspondances et les résultats mis en évidence. Des explications courtes, des diagrammes structurels et des références de syntaxe vous aident à comprendre et à modifier les schémas."
        },
        {
          "question": "Puis-je extraire des adresses e-mail, des URL ou d’autres contenus du texte ?",
          "answer": "- Oui, c’est vrai. Choisissez le mode Extrait et entrez un schéma approprié pour extraire des correspondances complètes ou des groupes de capture sélectionnés. L’outil prend en charge la déduplication, les séparateurs de texte personnalisés et les exportations TXT, JSON ou CSV."
        },
        {
          "question": "Pourquoi certaines expressions régulières prennent- elles du temps ?",
          "answer": "Des modèles complexes peuvent nécessiter un suivi approfondi. L’outil utilise un travailleur séparé et un délai d’exécution pour terminer les tâches dépassées. Essayez de simplifier le schéma, raccourcissez l’entrée ou ajustez les paramètres d’exécution."
        }
      ]
    }
  },
  "subtitle-tools": {
    "zh-Hant": {
      "title": "線上字幕工具 - SRT／VTT 轉換與時間調整 | Tool4Furry",
      "description": "線上轉換 SRT 與 WebVTT 字幕，逐條預覽時間和文字。支援整體提前或延後、單條字幕編輯、原始碼修改及檔案下載，全部在瀏覽器本機完成，無需上傳。",
      "h1": "字幕工具",
      "intro": "匯入字幕，檢視每一條內容，輕鬆轉換 SRT 與 WebVTT。需要時還可以調整時間、修改文字。",
      "steps": [
        "**匯入字幕：** 選擇或拖入 SRT、VTT 檔案，也可以貼上字幕文字。首次開啟時提供三條示例字幕，可直接體驗。",
        "**預覽內容：** 工具自動識別格式，逐條展示字幕開始時間、結束時間及正文，方便檢查。",
        "**轉換與調整：** 選擇 SRT 或 WebVTT 輸出。進階模式可以整體提前或延後時間，也可以編輯單條字幕或原始碼。",
        "**複製與下載：** 確認字幕內容和輸出格式後，複製結果或下載對應的字幕檔案。"
      ],
      "limitations": [
        "支援常規 SRT 與 WebVTT 字幕的雙向轉換、格式識別、多行正文和逐條預覽。快速模式預設顯示可直接轉換的示例字幕。",
        "進階模式支援整體時間提前或延後，調整精確到毫秒；也可以修改單條字幕時間與正文，或編輯原始碼後驗證應用。",
        "單次檔案讀取最大 32 MiB，文書處理上限為 1,600 萬 UTF-16 程式碼單元、10 萬條字幕。較大輸入會進行分頁預覽，實際處理能力仍受瀏覽器與裝置資源影響。",
        "支援 UTF-8 字幕，包括 BOM、LF 和 CRLF。匯出會使用目標格式的標準時間碼，保留字幕正文中的有效多行內容。",
        "支援部分 WebVTT Cue ID、定位設定及檔案頭說明；不支援 NOTE、STYLE、REGION 塊。轉換到 SRT 時，無法保留的 WebVTT 資訊會被明確提示，不能保證完全無損。",
        "無效時間碼、負時間、結束時間不晚於開始時間及不受支援的字幕結構會阻止輸出。帶 WebVTT 內嵌時間戳記的字幕不能直接進行整體時間偏移。所有處理均在瀏覽器本機完成，不上傳或持久儲存檔案。"
      ],
      "faq": [
        {
          "question": "可以在 SRT 和 WebVTT 之間互相轉換嗎？",
          "answer": "可以。匯入 SRT 或 WebVTT 後，工具會自動識別來源格式。你可以在輸出設定中選擇 SRT 或 WebVTT，並下載轉換後的檔案。首次開啟時還提供示例字幕，可以直接試用。"
        },
        {
          "question": "如何讓整份字幕提前或延後？",
          "answer": "切換至進階模式，選擇「提前」或「延後」，再輸入需要調整的秒數，例如 0.25 秒或 1.5 秒。工具會統一調整字幕時間，並保留每條字幕原有的持續時間。如果調整後出現負時間或其他無效時間，工具會阻止匯出。"
        },
        {
          "question": "WebVTT 轉 SRT 會丟失內容嗎？",
          "answer": "普通字幕時間和正文可以轉換，但部分 WebVTT 專有資訊，例如定位設定、字幕標識和檔案頭說明，無法直接保留在 SRT 中。工具會提示實際存在的不相容資訊；NOTE、STYLE、REGION 等目前不支援的塊會明確報錯，而不是靜默刪除。"
        },
        {
          "question": "字幕檔案會上傳到伺服器嗎？",
          "answer": "不會。字幕讀取、解析、預覽、編輯、格式轉換和檔案產生都在目前瀏覽器內完成。Tool4Furry 不會接收或持久儲存使用者的字幕檔案。"
        }
      ]
    },
    "ja": {
      "title": "オンライン字幕変換 - SRT／WebVTT と表示時間の編集 | Tool4Furry",
      "description": "SRT と WebVTT をブラウザーで変換します。字幕ごとのプレビューやテキスト・時刻の編集、全体のタイミング調整、変換後のファイルの保存に対応します。",
      "h1": "字幕ツール",
      "intro": "字幕ファイルを読み込んで表示内容を確認し、SRT と WebVTT を相互変換します。必要に応じて表示時間や字幕のテキストも調整できます。",
      "steps": [
        "**インポートの字幕** SRT または WebVTT ファイルを選択するか、またはサブタイトル テキストを貼り付けます。 最初のツールを開くと、3 つのサンプル キューが利用できます。",
        "**キューのレビュー** ツールは、ソース形式を検出し、サブタイトルの開始時間、終了時刻、テキストの各サブタイトルが表示されます。",
        "**変換または調整** 出力形式として SRT または WebVTT を選択します。 高度なモードは、タイミングをシフトしたり、個々のキューを編集したり、ソーステキストを変更したりすることができます。",
        "**コピーまたはダウンロード** 結果を確認し、変換された字幕をコピーするか、選択したファイル形式をダウンロードします。"
      ],
      "limitations": [
        "一般的なSRTとWebVTTの字幕、自動フォーマット検出、マルチラインキューテキストと視覚キューリスト間の変換をサポートします。 サンプル字幕が含まれています。",
        "高度なモードは、すべてのキューのミリ秒単位のシフトをサポートし、個々の時間とテキストを編集し、検証済みのソース編集を適用します。",
        "ファイルの読み込みは、32 MiB に限定されています。, まで 16 百万 UTF-16 コードユニットと 100,000 ドキュメントごとのキュー. 大規模なプレビューがpaginated; 実用的な容量は、ブラウザやデバイスリソースに依存します。.",
        "BOM および LF/ CRLF ラインエンディングを含むサポートUTF-8のサブタイトルファイル。出力は、宛先形式のタイミングの構文を使用し、サポートされているマルチラインキューテキストを保存します。",
        "一部の WebVTT のキュー識別子、位置設定、ヘッダーを保持できます。NOTE、STYLE、REGION ブロックには対応していません。SRT 変換時に WebVTT 固有の情報が失われる場合は、その旨を表示します。",
        "無効なタイムスタンプ、負のシフト時間、非積極的なキュー期間と未サポート構造は、エクスポートを防ぎます。 全体的な時間シフトは、インラインタイムスタンプ付きWebVTTキューで利用できなくなります。 ファイルはアップロードや永続的なストレージなしでブラウザにとどまります。"
      ],
      "faq": [
        {
          "question": "私はSRTをVTTとVTTをSRTに変換することができますか?",
          "answer": "はい。 フォーマットをインポートし、ツールが自動的に検出します。 出力としてSRTまたはWebVTTを選択し、変換されたファイルをダウンロードします。 また、組み込みのサンプル字幕を最初に試すことができます。"
        },
        {
          "question": "字幕のタイミングをシフトするにはどうすればよいですか?",
          "answer": "高度なモードを開き、Earlier または後で選択し、0.25 または 1.5 などの秒単位で時間オフセットを入力します。このツールは、期間を変更せずにキュータイムをシフトします。無効または負の結果時間はエクスポートを防ぎます。"
        },
        {
          "question": "WebVTT を SRT に変換すると情報は失われますか？",
          "answer": "通常の字幕の時刻とテキストは変換できます。WebVTT 固有の位置設定、識別子、ヘッダーには SRT で表せないものがあり、その場合は変換時にお知らせします。未対応の NOTE、STYLE、REGION ブロックを含むファイルは読み込みを拒否します。"
        },
        {
          "question": "サブタイトルファイルがアップロードされていますか?",
          "answer": "いいえ。 読書、解析、プレビュー、編集、変換、サブタイトルファイルをすべてお使いのブラウザでローカルに実行します。 Tool4Furry あなたの字幕を受信または永続的に保存しません。"
        }
      ]
    },
    "ko": {
      "title": "온라인 SRT·WebVTT 자막 변환 및 편집 | Tool4Furry",
      "description": "브라우저에서 SRT와 WebVTT를 변환합니다. 자막 구간을 미리 보고 표시 시각과 문구를 조정한 다음 결과를 다운로드하세요.",
      "h1": "자막 도구",
      "intro": "자막을 불러와 각 구간을 미리 보세요. SRT와 WebVTT 사이를 변환하고 필요한 경우 타임스탬프나 문구를 수정할 수 있습니다.",
      "steps": [
        "**자막 가져오기:** SRT 또는 WebVTT 파일을 선택하거나 자막 텍스트를 붙여 넣으세요. 처음에는 예시 구간 세 개가 표시됩니다.",
        "**자막 구간 확인:** 원본 형식을 감지해 자막 구간별 시작 시각, 종료 시각과 문구를 보여 줍니다.",
        "**변환 또는 조정:** SRT 또는 WebVTT를 선택하세요. 고급 모드에서 시간 이동, 구간별 편집 또는 소스 편집을 할 수 있습니다.",
        "**복사 또는 다운로드:** 결과를 확인한 뒤 자막을 복사하거나 선택한 형식으로 저장하세요."
      ],
      "limitations": [
        "일반 SRT 및 WebVTT 자막, 자동 형식 감지, 멀티 라인 큐 텍스트 및 시각적 큐 목록 사이의 변환을 지원합니다. 샘플 자막이 포함되어 있습니다.",
        "고급 모드는 모든 큐브의 밀리 초급 이동을 지원하며 개별 시간과 텍스트를 편집하고 검증 된 소스 편집을 적용합니다.",
        "파일은 32 MiB까지 읽을 수 있으며 문서당 UTF-16 코드 단위 1,600만 개, 자막 구간 10만 개까지 지원합니다. 미리보기 분량이 많으면 페이지로 나눠 표시합니다. 실제 처리 용량은 브라우저와 기기 리소스에 따라 달라집니다.",
        "지원 UTF-8 자막 파일, BOM 및 LF / CRLF 라인 종료 포함. 출력은 대상 형식의 타이밍 구문을 사용하고 지원되는 멀티 라인 큐 텍스트를 보존합니다.",
        "일부 WebVTT 자막 구간 식별자, 위치 설정과 헤더 문구를 보존합니다. NOTE, STYLE, REGION 블록은 지원하지 않습니다. SRT로 변환할 때 WebVTT 전용 정보가 손실되면 안내합니다.",
        "타임스탬프가 잘못되었거나, 이동 후 시각이 음수이거나, 자막 구간 길이가 0 이하이거나, 지원하지 않는 구조가 있으면 내보낼 수 없습니다. 인라인 타임스탬프가 있는 WebVTT 구간은 전체 시간 이동을 지원하지 않습니다. 파일은 브라우저에서 처리하며 업로드하거나 영구 저장하지 않습니다."
      ],
      "faq": [
        {
          "question": "SRT와 VTT를 서로 변환할 수 있나요?",
          "answer": "예. 형식을 가져 와서 도구는 자동으로 감지합니다. SRT 또는 WebVTT 출력으로 변환 된 파일을 다운로드하십시오. 내장 된 샘플 자막을 처음 시도 할 수도 있습니다."
        },
        {
          "question": "자막 시각을 어떻게 앞당기거나 늦추나요?",
          "answer": "고급 모드에서 ‘앞당기기’나 ‘늦추기’를 선택하고 0.25 또는 1.5처럼 초 단위 이동값을 입력하세요. 각 구간의 길이는 유지합니다. 이동한 시각이 잘못되었거나 음수이면 내보낼 수 없습니다."
        },
        {
          "question": "WebVTT를 SRT로 변환하면 정보가 손실되나요?",
          "answer": "손실될 수 있습니다. 일반적인 자막 시각과 문구는 변환되지만 WebVTT 전용 위치, 식별자, 헤더 정보 중 일부는 SRT에서 표현할 수 없습니다. 정보가 빠지면 알리고, 지원하지 않는 NOTE, STYLE, REGION 블록이 있는 문서는 거부합니다."
        },
        {
          "question": "자막 파일이 서버로 업로드되나요?",
          "answer": "아니요. 파일 읽기, 분석, 미리보기, 편집, 변환과 출력 파일 생성은 브라우저에서 진행합니다. Tool4Furry는 자막을 받거나 영구 저장하지 않습니다."
        }
      ]
    },
    "es": {
      "title": "Herramientas de subtítulos en línea – Convertir y editar SRT y WebVTT | Tool4Furry",
      "description": "Previsualiza, ajusta y convierte subtítulos en el navegador.",
      "h1": "Herramientas de subtítulos",
      "intro": "Importar subtítulos, previsualizar cada ficha y convertir entre SRT y WebVTT. Ajuste el tiempo y editar texto cuando necesite.",
      "steps": [
        "**Importar subtítulos** Elija o suelte un archivo SRT o WebVTT, o pegar texto subtítulo. Tres cues de muestra están disponibles cuando primero abra la herramienta.",
        "**Revisar los cues** La herramienta detecta el formato fuente y muestra el tiempo de inicio, el tiempo de finalización y el texto de cada subtítulo.",
        "**Convertir o ajustar** Elija SRT o WebVTT como el formato de salida. El modo avanzado también le permite cambiar el tiempo, editar cues individuales o modificar el texto fuente.",
        "**Copiar o descargar** Revise el resultado, luego copie los subtítulos convertidos o descargue el formato de archivo seleccionado."
      ],
      "limitations": [
        "Admite la conversión entre subtítulos comunes SRT y WebVTT, detección automática de formato, texto de cue multilineal y una lista de cue visual. Se incluyen los subtítulos de muestra.",
        "El modo avanzado admite el cambio de valores de milisegundos de todos los cues, la edición de los tiempos individuales y el texto, y la aplicación de ediciones validadas de fuentes.",
        "La lectura de archivos se limita a 32 MiB, con hasta 16 millones UTF-16 unidades de código y 100,000 cues por documento. Grandes previsualizaciones están paginadas; capacidad práctica también depende de recursos del navegador y del dispositivo.",
        "Soportes UTF-8 archivos subtítulos, incluyendo BOM y LF/ CRLF finales de línea. Output utiliza la sintaxis de tiempo del formato de destino y preserva el texto de cue multilínea compatible.",
        "Algunos WebVTT identificadores de cue, ajustes de posicionamiento y texto de cabecera se conservan. NOTA, bloques STYLE y REGION no son compatibles. Convertir a SRT puede desechar WebVTT - información específica, que se informa al usuario.",
        "Los horarios inválidos, los tiempos de cambio negativos, las duraciones no positivas y las estructuras no compatibles impiden la exportación. El cambio de tiempo general no está disponible para WebVTT cues con los horarios inline. Los archivos permanecen en su navegador sin subidas ni almacenamiento persistente."
      ],
      "faq": [
        {
          "question": "¿Puedo convertir SRT a VTT y VTT a SRT?",
          "answer": "Sí. Importar el formato y la herramienta lo detecta automáticamente. Elija SRT o WebVTT como la salida y descargar el archivo convertido. También puede probar los subtítulos de muestra incorporados primero."
        },
        {
          "question": "¿Cómo cambio el tiempo de subtítulos?",
          "answer": "Abrir modo avanzado, elegir más temprano o más tarde, e introducir un tiempo compensado en segundos, como 0.25 o 1.5. La herramienta cambia los tiempos de cue sin cambiar sus duraciónes. Los tiempos inválidos o negativos resultantes evitan la exportación."
        },
        {
          "question": "¿Se va a convertir WebVTT a SRT perder cualquier información?",
          "answer": "Puede ser. Los tiempos ordinarios y el texto pueden ser convertidos, pero algunos WebVTT - posicionamiento específico, identificadores e información de cabecera no pueden ser representados en SRT. La herramienta reporta pérdidas relevantes y rechaza bloques de NOTA, STYLE y REGION no soportados en lugar de eliminarlos silenciosamente."
        },
        {
          "question": "¿Están cargados mis archivos subtítulos?",
          "answer": "No. Lectura, persiguiendo, previsualización, edición, conversión y generación de archivos subtítulos ocurren localmente en su navegador. Tool4Furry no recibe o almacena constantemente sus subtítulos."
        }
      ]
    },
    "pt-BR": {
      "title": "Converter legendas SRT para VTT e VTT para SRT | Tool4Furry",
      "description": "Converta legendas SRT e WebVTT. Visualize cada bloco, ajuste os tempos, edite texto e marcações ou baixe os arquivos convertidos no navegador.",
      "h1": "Ferramentas de legendas",
      "intro": "Importe suas legendas, confira cada bloco e converta entre SRT e WebVTT. Ajuste os tempos e edite o texto quando precisar.",
      "steps": [
        "**Importe as legendas.** Selecione ou arraste um arquivo SRT ou WebVTT, ou cole o texto. Ao abrir a ferramenta, você encontra três blocos de exemplo.",
        "**Confira os blocos.** A ferramenta detecta o formato e exibe o início, o fim e o texto de cada bloco.",
        "**Converta ou ajuste.** Selecione SRT ou WebVTT como formato de saída. No modo Avançado, você também pode deslocar os tempos, editar blocos separadamente ou modificar o texto original.",
        "**Copie ou baixe.** Confira o resultado e copie as legendas convertidas ou baixe o arquivo no formato escolhido."
      ],
      "limitations": [
        "Converte legendas comuns entre SRT e WebVTT, detecta o formato automaticamente, aceita blocos com várias linhas e mostra uma lista visual de blocos. Inclui legendas de exemplo.",
        "O modo Avançado permite deslocar todos os blocos com precisão de milissegundos, editar tempos e textos individualmente e aplicar alterações validadas no texto original.",
        "A leitura de arquivos tem limite de 32 MiB, com até 16 milhões de unidades de código UTF-16 e 100.000 blocos por documento. Prévias extensas são paginadas. A capacidade prática também depende dos recursos do navegador e do dispositivo.",
        "Aceita arquivos de legenda em UTF-8 com ou sem BOM e quebras de linha LF ou CRLF. A saída usa a sintaxe de marcação de tempo do formato selecionado e preserva blocos de várias linhas compatíveis.",
        "Alguns identificadores WebVTT, opções de posicionamento e textos de cabeçalho são preservados. Blocos NOTE, STYLE e REGION são incompatíveis. A conversão para SRT pode descartar informações específicas de WebVTT. Nesse caso, a ferramenta informa o que foi descartado.",
        "Marcas de tempo inválidas, horários negativos após o deslocamento, blocos de duração zero ou negativa e estruturas incompatíveis impedem a exportação. O deslocamento global não funciona em blocos WebVTT com marcas de tempo no texto. Os arquivos permanecem no navegador, sem envio nem armazenamento persistente."
      ],
      "faq": [
        {
          "question": "Posso converter SRT em VTT e VTT em SRT?",
          "answer": "Sim. Importe um arquivo em qualquer um dos formatos para detectá-lo automaticamente. Selecione SRT ou WebVTT como saída e baixe o resultado. Se preferir, teste as legendas de exemplo."
        },
        {
          "question": "Como ajusto os tempos da legenda?",
          "answer": "No modo Avançado, selecione Adiantar ou Atrasar e indique o deslocamento em segundos, como 0,25 ou 1,5. A ferramenta desloca os horários sem alterar a duração dos blocos. Tempos inválidos ou negativos impedem a exportação."
        },
        {
          "question": "A conversão de WebVTT para SRT perde informações?",
          "answer": "Pode perder. Tempos e textos comuns são convertidos, mas certos dados de posicionamento, identificadores e cabeçalhos WebVTT não têm equivalente em SRT. A ferramenta indica perdas relevantes e rejeita blocos NOTE, STYLE e REGION incompatíveis."
        },
        {
          "question": "Meus arquivos de legenda são enviados a algum servidor?",
          "answer": "Não. A leitura, análise, prévia, edição, conversão e geração dos arquivos ocorrem no navegador. O Tool4Furry não recebe nem armazena suas legendas de forma persistente."
        }
      ]
    },
    "de": {
      "title": "SRT in VTT und VTT in SRT umwandeln | Tool4Furry",
      "description": "Konvertiere Untertitel zwischen SRT und WebVTT. Prüfe einzelne Einträge, passe Zeitmarken oder Text an und lade das Ergebnis lokal herunter.",
      "h1": "Untertitel-Tools",
      "intro": "Importiere Untertitel, prüfe jeden Eintrag in der Vorschau und wandle SRT und WebVTT ineinander um. Zeitmarken und Text lassen sich direkt bearbeiten.",
      "steps": [
        "**Untertitel importieren** Wähle eine SRT- oder WebVTT-Datei aus, ziehe sie in den Arbeitsbereich oder füge Text ein. Beim ersten Öffnen stehen drei Beispieleinträge bereit.",
        "**Einträge prüfen** Das Tool erkennt das Format und zeigt Startzeit, Endzeit und Text jedes Eintrags.",
        "**Konvertieren oder anpassen** Wähle SRT oder WebVTT als Ausgabe. Im erweiterten Modus kannst du Zeiten verschieben, einzelne Einträge bearbeiten oder den Quelltext ändern.",
        "**Kopieren oder herunterladen** Prüfe das Ergebnis und kopiere die konvertierten Untertitel oder lade die Datei herunter."
      ],
      "limitations": [
        "Konvertiert gängige SRT- und WebVTT-Dateien, erkennt das Format automatisch und unterstützt mehrzeilige Einträge. Eine visuelle Liste und Beispieldaten sind enthalten.",
        "Im erweiterten Modus kannst du alle Einträge millisekundengenau verschieben, einzelne Zeiten und Texte bearbeiten und geprüfte Änderungen am Quelltext übernehmen.",
        "Die Datei darf bis zu 32 MiB groß sein. Pro Dokument sind bis zu 16 Millionen UTF-16-Codeeinheiten und 100.000 Untertiteleinträge möglich. Lange Vorschauen sind aufgeteilt. Die praktische Kapazität hängt auch von Browser und Gerät ab.",
        "Unterstützt UTF-8-Untertiteldateien einschließlich BOM sowie LF und CRLF. Die Ausgabe verwendet die Zeitsyntax des Zielformats und erhält unterstützte mehrzeilige Texte.",
        "Bestimmte Kennungen, Positionierungseinstellungen und Kopfzeilentexte von WebVTT bleiben erhalten. NOTE-, STYLE- und REGION-Blöcke werden nicht unterstützt. Beim Konvertieren nach SRT können WebVTT-spezifische Angaben entfallen. Das Tool weist darauf hin.",
        "Ungültige Zeiten, negative Ergebnisse nach Verschiebung, Einträge ohne positive Dauer und nicht unterstützte Strukturen verhindern den Export. Bei WebVTT mit Zeitmarken im Text steht die gemeinsame Verschiebung nicht zur Verfügung. Dateien bleiben ohne Upload oder dauerhafte Speicherung im Browser."
      ],
      "faq": [
        {
          "question": "Kann ich SRT in VTT und VTT in SRT umwandeln?",
          "answer": "Ja. Das Tool erkennt beim Import das Format. Wähle SRT oder WebVTT als Ausgabe und lade die Datei herunter. Du kannst zuerst die integrierten Beispiele ausprobieren."
        },
        {
          "question": "Wie verschiebe ich Untertitel zeitlich?",
          "answer": "Wähle im erweiterten Modus „Früher“ oder „Später“ und gib einen Versatz in Sekunden ein, etwa 0.25 oder 1.5. Die Dauer der Einträge bleibt erhalten. Ungültige oder negative Zeiten verhindern den Export."
        },
        {
          "question": "Können bei der Konvertierung von WebVTT zu SRT Informationen verloren gehen?",
          "answer": "Ja. Übliche Zeiten und Texte lassen sich konvertieren. Manche positionierungsbezogenen Angaben, Kennungen und Kopfzeilen aus WebVTT lassen sich in SRT nicht darstellen. Das Tool zeigt relevante Verluste an und lehnt nicht unterstützte NOTE-, STYLE- und REGION-Blöcke ab."
        },
        {
          "question": "Werden meine Untertiteldateien hochgeladen?",
          "answer": "Nein. Lesen, Prüfen, Vorschau, Bearbeitung, Konvertierung und Erstellung laufen lokal. Tool4Furry erhält deine Untertitel nicht und speichert sie nicht dauerhaft."
        }
      ]
    },
    "fr": {
      "title": "Convertir des sous-titres SRT en VTT et VTT en SRT | Tool4Furry",
      "description": "Vérifiez et convertissez des sous-titres entre SRT et WebVTT directement dans le navigateur.",
      "h1": "Convertisseur de sous-titres",
      "intro": "Importez des sous-titres, prévisualisez chaque segment et convertissez-les entre SRT et WebVTT. Ajustez leur synchronisation et éditez le texte au besoin.",
      "steps": [
        "**Les sous-titres à importer** Choisissez ou laissez tomber un fichier SRT ou WebVTT, ou collez le texte de sous-titre. Trois échantillons sont disponibles lorsque vous ouvrez l’outil pour la première fois.",
        "**Revoir les indices** L’outil détecte le format source et affiche l’heure de démarrage, l’heure de fin et le texte de chaque sous-titre.",
        "**Convertir ou ajuster** Choisissez SRT ou WebVTT comme format de sortie. Le mode avancé vous permet également de changer le timing, de modifier les indices individuels ou de modifier le texte source.",
        "**Copier ou télécharger** Revoir le résultat, puis copier les sous-titres convertis ou télécharger le format de fichier sélectionné."
      ],
      "limitations": [
        "Prend en charge la conversion entre les sous-titres SRT et WebVTT communs, la détection automatique du format, le texte de signal multilinier et une liste de signal visuel. Des sous-titres sont inclus.",
        "Le mode avancé prend en charge le déplacement précis de tous les signaux en millisecondes, l’édition de temps et de texte individuels et l’application de modifications de source validées.",
        "La lecture des fichiers est limitée à 32 MiB, avec jusqu’à 16 millions d’unités de code UTF-16 et 100 000 signaux par document. Les grandes prévisualisations sont paginées ; la capacité pratique dépend également des ressources du navigateur et de l’appareil.",
        "Prend en charge les fichiers de sous-titres UTF-8, y compris les extrémités des lignes BOM et LF/CRLF. La sortie utilise la syntaxe de chronométrage du format de destination et conserve le texte de cue multiline soutenu.",
        "Certains identifiants WebVTT, paramètres de positionnement et texte d’en-tête sont conservés. NOTE, les blocs STYLE et REGION ne sont pas pris en charge. La conversion en SRT peut éliminer les informations spécifiques à WebVTT, qui sont communiquées à l’utilisateur.",
        "Les horodatages invalides, les temps de déplacement négatifs, les durées non positives et les structures non soutenues empêchent l’exportation. Le changement de temps global n’est pas disponible pour les signaux WebVTT avec horodatages en ligne. Les fichiers restent dans votre navigateur sans envoi à un serveur ni stockage permanent."
      ],
      "faq": [
        {
          "question": "Je peux convertir SRT en VTT et VTT en SRT ?",
          "answer": "- Oui, c’est vrai. Importer l’un ou l’autre format et l’outil le détecte automatiquement. Choisissez SRT ou WebVTT comme sortie et téléchargez le fichier converti. Vous pouvez aussi essayer d’abord les sous-titres de l’échantillon intégrés."
        },
        {
          "question": "Comment changer le temps des sous-titres ?",
          "answer": "Ouvrez le mode Avancé, sélectionnez Plus tôt ou plus tard, et entrez un décalage de temps en secondes, par exemple 0,25 ou 1,5. L’outil modifie les temps de signal sans modifier leur durée. Les délais invalides ou négatifs qui en résultent empêchent l’exportation."
        },
        {
          "question": "La conversion de WebVTT en SRT perdra-t-elle des informations ?",
          "answer": "C’est peut-être. Les temps de signal et le texte ordinaires peuvent être convertis, mais certains emplacements, identifiants et informations d’en-tête spécifiques WebVTT ne peuvent pas être représentés dans SRT. L’outil rapporte les pertes pertinentes et rejette les blocs NOTE, STYLE et REGION non pris en charge plutôt que de les supprimer silencieusement."
        },
        {
          "question": "Mes fichiers de sous-titres sont-ils envoyés à un serveur ?",
          "answer": "La lecture, l’analyse, l’aperçu, l’édition, la conversion et la génération de fichiers de sous-titres se produisent tous localement dans votre navigateur. Tool4Furry ne reçoit pas ou ne stocke pas constamment vos sous-titres."
        }
      ]
    }
  },
  "svg-converter": {
    "zh-Hant": {
      "title": "線上 SVG 轉換工具 - SVG 轉圖片與點陣圖向量化 | Tool4Furry",
      "description": "線上轉換 SVG 與 PNG、JPEG、WebP、AVIF 圖片，支援高畫質點陣化、多尺寸 ICO 圖示產生、彩色及黑白點陣圖向量化、像素藝術轉換與 SVG 圖片封裝。無需上傳檔案。",
      "h1": "SVG 轉換",
      "intro": "在向量圖形與點陣圖之間自由轉換。透過 SVG 點陣化、點陣圖向量化和圖片封裝三種模式，產生高畫質圖片、網站圖示或可編輯的 SVG 圖形，適用於設計素材、插畫、Logo、線稿及像素藝術。",
      "steps": [
        "**選擇轉換模式：** 根據需要選擇 SVG 點陣化、點陣圖向量化或圖片封裝。",
        "**匯入檔案：** 開啟 SVG 或受支援的點陣圖檔案，也可以直接貼上並編輯 SVG 原始碼。",
        "**調整轉換設定：** 設定輸出格式、解析度、背景、向量化預設或圖片適應方式，並檢視預覽效果。",
        "**儲存結果：** 確認轉換結果後下載圖片、ICO 或 SVG 檔案，也可以使用瀏覽器支援的剪貼簿功能。"
      ],
      "limitations": [
        "SVG 點陣化支援 PNG、JPEG、WebP、AVIF 和 ICO。PNG 等普通點陣圖輸出最大邊長為 16384px、最多 4000 萬像素；複雜效果、AVIF 編碼及裝置能力具有獨立限制。",
        "SVG 檔案最大為 32 MiB。較大的原始碼採用受限的大檔案展示模式。支援常見靜態形狀、路徑、文字、漸層、遮罩、裁切及受支援的 CSS，不保證相容所有 SVG 文件。",
        "點陣圖向量化支援 PNG、JPEG、WebP 和 AVIF，提供彩色、黑白及像素藝術轉換。常規描摹工作解析度最多約 400 萬像素，高解析度圖片可能需要降取樣處理。",
        "向量化屬於圖形重建過程，複雜照片、漸層和細微紋理可能產生簡化。Pixel Art 模式以保留像素結構為目標，半透明顏色精度可能受瀏覽器解碼方式影響。",
        "圖片封裝產生包含內嵌點陣圖的自包含 SVG，不會將原圖轉換為真正的向量路徑。ICO 支援 16、32、48、64、128 和 256px 尺寸。",
        "不支援指令碼、外部資源、不受支援的動畫及超出安全預算的 SVG。所有檔案讀取、轉換和匯出均在瀏覽器內完成，不上傳或持久儲存使用者檔案。"
      ],
      "faq": [
        {
          "question": "SVG 可以轉換成哪些圖片格式？",
          "answer": "支援將靜態 SVG 轉換為 PNG、JPEG、WebP、AVIF 和 ICO。可以調整輸出尺寸、倍率及背景，其中支援透明通道的格式能夠保留圖形透明區域。"
        },
        {
          "question": "如何將 PNG 或 JPG 圖片轉換為真正的 SVG？",
          "answer": "選擇點陣圖向量化模式，匯入圖片並選擇合適的描摹預設。工具會根據顏色和輪廓產生向量路徑，而不是簡單地將原始圖片內嵌 SVG 檔案。"
        },
        {
          "question": "點陣圖向量化與圖片封裝有什麼區別？",
          "answer": "點陣圖向量化會重新構建可縮放的向量圖形，外觀可能有所變化。圖片封裝則保留點陣圖內容，將其放入 SVG 文件，不會獲得真正的無限縮放能力。"
        },
        {
          "question": "可以使用 SVG 產生網站 favicon 圖示嗎？",
          "answer": "可以。選擇 ICO 輸出格式，並選取所需圖示尺寸。工具支援在一個 ICO 檔案中包含多個尺寸，適用於網站圖示及其他支援 ICO 的使用場景。"
        }
      ]
    },
    "ja": {
      "title": "オンライン SVG 変換ツール - 画像への変換とベクター化 | Tool4Furry",
      "description": "SVG を PNG、JPEG、WebP、AVIF、ICO に変換します。ラスター画像のベクター化、ドット絵に適した変換、SVG への画像埋め込みに対応し、ブラウザー内で処理します。",
      "h1": "SVG 変換",
      "intro": "SVG のラスター化、画像のベクター化、画像の埋め込みから変換方法を選べます。ロゴ、イラスト、線画、ドット絵をもとに、高解像度画像やウェブサイトのアイコン、編集可能な SVG を作成します。",
      "steps": [
        "**変換モードを選択する** 選択する SVG rasterization、ビットマップのベクター化または画像の埋め込み。",
        "**ファイルのインポート** SVG またはサポートされているラスター画像、またはペーストおよび編集 SVG ソースコードを直接開きます。",
        "**変換設定を調整する** 出力形式、寸法、背景、ベクター化プリセット、画像フィッティングの設定、プレビューの検討",
        "**結果を保存** 変換された画像、ICO、またはSVGファイルをダウンロードするか、サポートされているクリップボード機能を使用します。"
      ],
      "limitations": [
        "SVG のラスター化は PNG、JPEG、WebP、AVIF、ICO に対応します。通常のラスター出力は長辺 16,384 ピクセル、4,000 万画素までです。複雑な効果、AVIF のエンコード、端末の処理能力には別途制限があります。",
        "SVG ファイルは 32 MiB までです。大きなソースは制限付きの表示モードで開きます。一般的な静的図形、パス、テキスト、グラデーション、マスク、クリッピングと一部の CSS に対応します。すべての SVG との互換性を保証するものではありません。",
        "画像のベクター化は PNG、JPEG、WebP、AVIF を読み込み、カラー、白黒、ドット絵の各モードを選べます。標準的なトレースの処理解像度は約 400 万画素までです。それより大きな画像は縮小して処理する場合があります。",
        "ベクター化は画像を図形として再構成します。複雑な写真、グラデーション、細かな質感は単純化される場合があります。ドット絵モードはピクセルの構造を保つことを目的としていますが、半透明色の精度はブラウザーのデコード方式によって異なります。",
        "画像の埋め込みでは、ベクターパスを再構成せずラスター画像データを含めた自己完結型の SVG を作成します。ICO は 16、32、48、64、128、256 ピクセルで出力できます。",
        "スクリプト、外部リソース、対応外のアニメーション、安全性の上限を超える SVG は処理できません。読み込み、変換、出力はブラウザー内で行い、アップロードや永続的な保存は行いません。"
      ],
      "faq": [
        {
          "question": "SVG ファイルはどの形式に変換できますか？",
          "answer": "静的な SVG を PNG、JPEG、WebP、AVIF、ICO に変換できます。出力サイズ、倍率、背景を調整でき、対応する形式では透明度も保持できます。"
        },
        {
          "question": "PNG や JPG をベクター形式の SVG にできますか？",
          "answer": "画像のベクター化モードで、画像を読み込んでトレースのプリセットを選択します。元画像を貼り込むだけでなく、色と輪郭をもとにベクターパスを再構成します。"
        },
        {
          "question": "ベクター化と画像の埋め込みの違いは何ですか？",
          "answer": "ベクター化は拡大できるベクター図形に作り直すため、見た目が変わる場合があります。画像の埋め込みは元のラスター画像を SVG の中に保持するため、拡大表示しても元の解像度は変わりません。"
        },
        {
          "question": "SVG からサイトのファビコンを作成できますか？",
          "answer": "出力形式で ICO を選び、必要なアイコンのサイズを指定してください。1 つの ICO ファイルに、サイトのアイコンやほかの対応アプリで使う複数の解像度を収められます。"
        }
      ]
    },
    "ko": {
      "title": "온라인 SVG 변환기 · 래스터화, 벡터화, 이미지 삽입 | Tool4Furry",
      "description": "SVG를 PNG, JPEG, WebP, AVIF 또는 ICO로 변환합니다. 래스터 이미지를 벡터 경로로 바꾸거나 픽셀 아트를 보존하고 SVG에 이미지를 삽입하세요.",
      "h1": "SVG 변환기",
      "intro": "SVG 래스터화, 비트맵 벡터화, 이미지 삽입의 세 가지 모드로 변환하세요. 로고나 일러스트, 선화, 픽셀 아트를 고해상도 이미지, 사이트 아이콘 또는 편집 가능한 SVG로 만들 수 있습니다.",
      "steps": [
        "**변환 모드 선택:** SVG 래스터화, 비트맵 벡터화 또는 이미지 삽입을 선택하세요.",
        "**파일 가져오기:** SVG나 지원되는 래스터 이미지를 열거나 SVG 소스를 직접 붙여 넣어 편집하세요.",
        "**변환 설정:** 출력 형식, 크기, 배경, 벡터화 프리셋 또는 이미지 맞춤을 설정하고 결과를 미리 보세요.",
        "**결과 저장:** 변환된 이미지, ICO 또는 SVG를 다운로드하거나 지원되는 클립보드 기능을 사용하세요."
      ],
      "limitations": [
        "SVG를 PNG, JPEG, WebP, AVIF, ICO로 래스터화할 수 있습니다. 표준 래스터 출력은 한 변 최대 16,384픽셀, 전체 4,000만 픽셀입니다. 복잡한 효과, AVIF 인코딩과 기기별 능력에는 별도 한도가 적용됩니다.",
        "SVG 파일은 최대 32 MiB까지 지원합니다. 큰 문서는 제한된 표시 모드로 열립니다. 일반적인 정적 도형, 패스, 텍스트, 그라디언트, 마스크, 클리핑, 지원하는 CSS를 처리할 수 있지만 모든 SVG 문서와의 호환성을 보장하지는 않습니다.",
        "PNG, JPEG, WebP, AVIF를 컬러, 흑백, 픽셀 아트 모드로 벡터화할 수 있습니다. 표준 추적의 처리 해상도는 약 400만 픽셀이며 더 큰 이미지는 픽셀 수를 줄여야 할 수 있습니다.",
        "벡터화 재구성 도표는 복잡한 사진, 윤활제 및 정밀한 짜임새를 간단하게 할지도 모릅니다. 화소 예술 형태는 화소 구조를 보존하는 것을 돕고, 반투명한 색깔 정밀도는 브라우저의 해독 방법에 달려 있을 수 있습니다.",
        "이미지 삽입은 벡터 패스를 새로 만드는 대신 래스터 이미지 데이터를 SVG 파일 안에 포함합니다. ICO는 16, 32, 48, 64, 128, 256픽셀 크기를 지원합니다.",
        "스크립트, 외부 리소스, 지원하지 않는 애니메이션 또는 안전 처리 한도를 초과한 SVG는 지원하지 않습니다. 브라우저에서 파일을 읽고 변환해 내보내며 업로드하거나 영구 저장하지 않습니다."
      ],
      "faq": [
        {
          "question": "SVG를 어떤 파일 형식으로 변환할 수 있나요?",
          "answer": "정체되는 SVG 파일은 PNG, JPEG, WebP, AVIF 및 ICO로 개조될 수 있습니다. 호환되는 체재가 투명성을 보존할 수 있는 동안 산출 차원, 스케일링 및 배경을 조정할 수 있습니다."
        },
        {
          "question": "PNG나 JPG를 벡터 SVG로 어떻게 변환하나요?",
          "answer": "비트맵 벡터화를 선택하고 이미지를 가져 와서 적절한 추적을 선택하십시오. 변환은 이미지 색상과 윤곽에서 벡터 경로를 재구성하여 원래 비트 맵을 삽입합니다."
        },
        {
          "question": "벡터화와 이미지 삽입은 어떻게 다른가요?",
          "answer": "벡터화는 확장 가능한 벡터 그래픽을 재구성하고 외관을 변경할 수 있습니다. 이미지는 무한하게 확장할 수 없는 SVG 문서 안쪽에 래스터 내용을 보존합니다."
        },
        {
          "question": "SVG로 웹사이트 파비콘을 만들 수 있나요?",
          "answer": "예. 출력 형식으로 ICO를 선택하고 필요한 아이콘 크기를 선택하십시오. 단일 ICO 파일은 웹 사이트 아이콘 및 기타 호환 응용 프로그램에 대한 여러 가지 해상도를 포함 할 수 있습니다."
        }
      ]
    },
    "es": {
      "title": "Conversor SVG en línea – Rasterizar SVG o vectorizar imágenes | Tool4Furry",
      "description": "Convierte entre SVG y los formatos de imagen más habituales.",
      "h1": "Conversor SVG",
      "intro": "Convierte gráficos vectoriales e imágenes con tres modos: rasterizar SVG, vectorizar un mapa de bits e incrustar una imagen. Crea imágenes de alta resolución, iconos web y SVG editables a partir de logotipos, ilustraciones y dibujos.",
      "steps": [
        "**Elija un modo de conversión** Seleccione SVG rasterización, vectorización de bitmap o embedding de imagen.",
        "**Importar su archivo** Abra un SVG o imagen de raster soportada, o pegar y editar SVG código fuente directamente.",
        "**Ajuste los ajustes de conversión** Configure formatos de salida, dimensiones, fondos, presets de vectorización o ajuste de imagen, y revise la vista previa.",
        "**Guardar el resultado** Descargue el archivo de imagen convertido, ICO o SVG, o utilice las funciones de portapapeles compatibles."
      ],
      "limitations": [
        "Rasteriza SVG a PNG, JPEG, WebP, AVIF e ICO. La salida rasterizada estándar admite hasta 16.384 píxeles por lado y 40 megapíxeles. Los efectos complejos, la codificación AVIF y el dispositivo tienen límites propios.",
        "Los SVG admiten hasta 32 MiB. Los documentos grandes se muestran en un modo restringido. Se aceptan formas estáticas habituales, trazados, texto, degradados, máscaras, recortes y CSS compatible. No se garantiza la compatibilidad con cualquier SVG.",
        "Vectoriza PNG, JPEG, WebP y AVIF en color, blanco y negro o arte de píxeles. El trazado estándar trabaja con un máximo aproximado de cuatro megapíxeles. Puede reducir la resolución de las imágenes más grandes.",
        "La vectorización reconstruye las formas y puede simplificar fotografías complejas, degradados y texturas finas. El modo de arte de píxeles busca conservar la cuadrícula. La precisión del color semitransparente depende de cómo decodifique el navegador.",
        "Incrustar una imagen crea un SVG autónomo con los datos rasterizados en lugar de reconstruir los trazados vectoriales. Los ICO admiten tamaños de 16, 32, 48, 64, 128 y 256 píxeles.",
        "No se admiten scripts, recursos externos, animaciones no compatibles ni SVG que superen los límites de seguridad. Los archivos se leen, convierten y exportan en tu navegador, sin subidas ni almacenamiento permanente."
      ],
      "faq": [
        {
          "question": "¿A qué formatos puedo convertir archivos SVG a?",
          "answer": "Los archivos Static SVG se pueden convertir en PNG, JPEG, WebP, AVIF e ICO. Puede ajustar las dimensiones de salida, escalado y fondos, mientras que formatos compatibles pueden preservar la transparencia."
        },
        {
          "question": "¿Cómo puedo convertir un PNG o JPG en un real SVG?",
          "answer": "Elija la vectorización bitmap, importar su imagen y seleccionar un preset de localización adecuado. El convertidor reconstruye las rutas vectoriales de los colores de imagen y contornos en lugar de simplemente incrustar el bitmap original."
        },
        {
          "question": "¿Cuál es la diferencia entre la vectorización y la incrustación de imágenes?",
          "answer": "Vectorization reconstruye gráficos vectoriales escalables y puede cambiar su apariencia. Image embedding preserva el contenido de raster dentro de un documento SVG sin hacerlo infinitamente escalable."
        },
        {
          "question": "¿Puedo generar un favicón de sitio web de un SVG?",
          "answer": "Sí. Seleccione ICO como formato de salida y elija los tamaños de iconos requeridos. Un solo archivo ICO puede contener múltiples resoluciones para iconos del sitio web y otras aplicaciones compatibles."
        }
      ]
    },
    "pt-BR": {
      "title": "Converter SVG em imagem e vetorizar imagens online | Tool4Furry",
      "description": "Converta SVG em PNG, JPEG, WebP, AVIF ou ICO. Transforme imagens rasterizadas em vetores, preserve pixel art ou incorpore imagens a um SVG no navegador.",
      "h1": "Conversor de SVG",
      "intro": "Converta imagens vetoriais e raster com três modos: rasterizar SVG, vetorizar bitmap e incorporar imagens. Crie imagens em alta resolução, ícones de sites e vetores editáveis de logotipos, ilustrações, desenhos e pixel art.",
      "steps": [
        "**Escolha o modo de conversão.** Selecione rasterização de SVG, vetorização de imagens raster ou incorporação de imagem.",
        "**Importar o seu arquivo** Abrir uma imagem de raster SVG ou suportada, ou colar e editar o código fonte SVG diretamente.",
        "**Configure a conversão.** Ajuste formato, dimensões, fundo e as predefinições de vetorização ou enquadramento, conforme o modo. Confira a prévia.",
        "**Salvar o resultado** Faça o download da imagem convertida, do arquivo ICO ou SVG, ou use os recursos do clipboard suportados."
      ],
      "limitations": [
        "A rasterização de SVG oferece PNG, JPEG, WebP, AVIF e ICO. As exportações raster padrão têm limite de 16.384 pixels por lado e 40 megapixels. Efeitos complexos, codificação AVIF e recursos do dispositivo têm limites próprios.",
        "Os arquivos SVG são limitados a 32 MiB. Grandes documentos de origem usam um modo de exibição restrito. Formas estáticas comuns, caminhos, texto, gradientes, máscaras, clipping e CSS suportados são aceites, mas a compatibilidade com cada documento SVG não é garantida.",
        "A vetorização de imagens raster aceita PNG, JPEG, WebP e AVIF, com modos colorido, preto e branco e pixel art. A vetorização padrão trabalha com até cerca de quatro megapixels. Imagens maiores podem ter a resolução reduzida antes do processamento.",
        "A vetorização reconstrói os gráficos e pode simplificar fotos complexas, degradês e texturas finas. O modo Pixel Art busca preservar a estrutura dos pixels. A precisão das cores semitransparentes pode variar conforme o método de decodificação do navegador.",
        "Incorporar uma imagem gera um SVG autossuficiente com os dados raster da imagem. A exportação em ICO oferece tamanhos de 16, 32, 48, 64, 128 e 256 px.",
        "Scripts, recursos externos, animações incompatíveis e SVGs acima dos limites de segurança são rejeitados. O navegador lê, converte e exporta os arquivos localmente, sem envio a servidores nem armazenamento persistente."
      ],
      "faq": [
        {
          "question": "Em que formatos posso converter arquivos SVG?",
          "answer": "Os arquivos SVG estáticos podem ser convertidos em PNG, JPEG, WebP, AVIF e ICO. Você pode ajustar as dimensões de saída, escalagem e fundos, enquanto formatos compatíveis podem preservar a transparência."
        },
        {
          "question": "Como posso converter uma PNG ou JPG em um SVG real?",
          "answer": "Escolha a vetorização de imagens raster, importe a imagem e selecione uma predefinição adequada. O conversor reconstrói caminhos vetoriais a partir das cores e dos contornos da imagem."
        },
        {
          "question": "Qual é a diferença entre vetorizar e incorporar uma imagem?",
          "answer": "A vetorização reconstrói a imagem como gráficos vetoriais escaláveis e pode alterar sua aparência. Incorporar a imagem preserva os dados raster no SVG, com os mesmos limites de ampliação do original."
        },
        {
          "question": "Posso gerar um favicon do site a partir de um SVG?",
          "answer": "Sim. Selecione ICO como formato de saída e escolha os tamanhos de ícone necessários. Um único arquivo ICO pode conter várias resoluções para ícones do site e outros aplicativos compatíveis."
        }
      ]
    },
    "de": {
      "title": "SVG online konvertieren – Rastergrafik und Vektorisierung | Tool4Furry",
      "description": "Wandle SVG in PNG, JPEG, WebP, AVIF oder ICO um. Vektorisiere Rasterbilder, erhalte Pixel-Art oder bette Bilder in SVG ein. Alles läuft lokal im Browser.",
      "h1": "SVG-Konverter",
      "intro": "Wähle zwischen SVG-Rasterung, Vektorisierung und Bildeinbettung. Erstelle hochauflösende Bilder, Website-Icons und bearbeitbare SVG-Grafiken aus Logos, Illustrationen, Linienzeichnungen und Pixel-Art.",
      "steps": [
        "**Konvertierungsmodus wählen** Wähle SVG-Rasterung, Vektorisierung oder Bildeinbettung.",
        "**Datei importieren** Öffne ein SVG oder ein unterstütztes Rasterbild. Du kannst SVG-Quelltext auch direkt einfügen und bearbeiten.",
        "**Konvertierung einstellen** Lege Format, Abmessungen, Hintergrund, Vektorisierungsvorgabe oder Bildanpassung fest und prüfe die Vorschau.",
        "**Ergebnis speichern** Lade das Bild, das ICO oder das SVG herunter oder kopiere es, wenn der Browser dies unterstützt."
      ],
      "limitations": [
        "Die SVG-Rasterung unterstützt PNG, JPEG, WebP, AVIF und ICO. Standard-Rasterausgaben erlauben bis zu 16.384 px pro Seite und 40 Megapixel. Für komplexe Effekte, AVIF und Gerätefunktionen gelten eigene Grenzen.",
        "SVG-Dateien sind auf 32 MiB begrenzt. Große Quelldateien haben eine eingeschränkte Anzeige. Unterstützt werden gängige statische Formen, Pfade, Text, Farbverläufe, Masken, Beschnitt und zulässiges CSS. Kompatibilität mit jedem SVG ist nicht garantiert.",
        "Die Vektorisierung unterstützt PNG, JPEG, WebP und AVIF in Farbe, Schwarz-Weiß und Pixel-Art. Die Standardverarbeitung arbeitet mit bis zu etwa vier Megapixeln. Größere Bilder müssen gegebenenfalls herunterskaliert werden.",
        "Vektorisierung rekonstruiert Grafiken und kann Fotos, Verläufe und feine Texturen vereinfachen. Pixel-Art soll die Pixelstruktur erhalten. Die Genauigkeit halbtransparenter Farben hängt auch von der Browser-Dekodierung ab.",
        "Ein eingebettetes Bild bleibt als Rastergrafik in einem eigenständigen SVG erhalten. ICO unterstützt Größen mit 16, 32, 48, 64, 128 und 256 Pixeln.",
        "Skripte, externe Ressourcen, nicht unterstützte Animationen und SVG-Dateien oberhalb der Sicherheitslimits werden abgelehnt. Import, Konvertierung und Export erfolgen ohne Upload oder dauerhafte Speicherung im Browser."
      ],
      "faq": [
        {
          "question": "In welche Formate kann ich SVG-Dateien konvertieren?",
          "answer": "Statische SVGs lassen sich in PNG, JPEG, WebP, AVIF und ICO umwandeln. Ausgabeabmessungen, Skalierung und Hintergrund lassen sich einstellen. Geeignete Formate unterstützen Transparenz."
        },
        {
          "question": "Wie mache ich aus PNG oder JPG eine Vektorgrafik?",
          "answer": "Wähle „Vektorisieren“, importiere das Bild und stelle eine passende Vorgabe ein. Das Tool rekonstruiert Vektorpfade aus Farben und Konturen."
        },
        {
          "question": "Worin unterscheiden sich Vektorisierung und Bildeinbettung?",
          "answer": "Vektorisierung erzeugt skalierbare Formen und kann das Aussehen verändern. Einbettung erhält das Rasterbild im SVG und dessen begrenzte Auflösung."
        },
        {
          "question": "Kann ich aus einem SVG ein Website-Favicon erstellen?",
          "answer": "Ja. Wähle ICO und die gewünschten Symbolgrößen. Eine ICO-Datei kann mehrere Auflösungen für Website-Icons und andere kompatible Anwendungen enthalten."
        }
      ]
    },
    "fr": {
      "title": "Convertir des SVG en images et vectoriser des images en ligne | Tool4Furry",
      "description": "Convertissez un fichier SVG en image matricielle ou vectorisez une image dans le navigateur. Ajustez les paramètres et prévisualisez le résultat avant le téléchargement.",
      "h1": "Convertisseur SVG",
      "intro": "Passez du dessin vectoriel à l’image matricielle et inversement, grâce à trois modes dédiés : rastérisation SVG, vectorisation d’image et incorporation d’image. Créez des images haute définition, des icônes et des SVG modifiables à partir de logos, d’illustrations, de dessins au trait et de pixel art.",
      "steps": [
        "**Choisissez un mode de conversion** Sélectionnez la rasterisation SVG, la vectorisation de la carte bit ou l’intégration d’image.",
        "**Importer votre fichier** Ouvrez un SVG ou une image raster prise en charge, ou collez et modifiez directement le code source SVG.",
        "**Ajuster les paramètres de conversion** Configurer les formats de sortie, les dimensions, les arrière-plans, les préréglages de vectorisation ou l’ajustement d’image, et examiner l’aperçu.",
        "**Enregistrer le résultat** Téléchargez l’image convertie, le fichier ICO ou SVG, ou utilisez les fonctionnalités de clipboard prises en charge."
      ],
      "limitations": [
        "La rasterisation SVG prend en charge PNG, JPEG, WebP, AVIF et ICO. Les exportations standard de raster supportent un bord maximal de 16 384 pixels et un budget de 40 mégapixels. Les effets complexes, le codage AVIF et les capacités du dispositif ont des limites distinctes.",
        "Les fichiers SVG sont limités à 32 MiB. Les grands documents de source utilisent un mode d’affichage restreint. Les formes statiques communes, les chemins, le texte, les dégradés, les masques, les clips et le CSS pris en charge sont acceptés, mais la compatibilité avec chaque document SVG n’est pas garantie.",
        "La vectorisation Bitmap accepte PNG, JPEG, WebP et AVIF, avec des modes de couleur, noir et blanc et de pixel art. Le traçage standard utilise une résolution de travail allant jusqu’à environ quatre mégapixels. Les images plus grandes peuvent nécessiter des échantillonnages.",
        "La vectorisation reconstruit les graphiques et peut simplifier les photographies complexes, les dégradés et les textures fines. Le mode Pixel Art vise à préserver la structure des pixels, tandis que la précision des couleurs semi-transparente peut dépendre de la méthode de décodage du navigateur.",
        "L’intégration d’image crée un SVG autonome contenant des données d’image raster plutôt que des voies vectorielles reconstituées. Les exportations ICO prennent en charge les tailles de 16, 32, 48, 64, 128 et 256 pixels.",
        "Les scripts, les ressources externes, les animations non prises en charge et les documents SVG dépassant les budgets de sécurité ne sont pas pris en charge. Les fichiers sont lus, convertis et exportés localement dans votre navigateur sans envoi à un serveur ni stockage permanent."
      ],
      "faq": [
        {
          "question": "Dans quels formats puis-je convertir les fichiers SVG ?",
          "answer": "Les fichiers SVG statiques peuvent être convertis en PNG, JPEG, WebP, AVIF et ICO. Vous pouvez ajuster les dimensions de sortie, l’échelle et les arrière-plans, tandis que les formats compatibles peuvent préserver la transparence."
        },
        {
          "question": "Comment puis-je convertir un PNG ou un JPG en un vrai SVG ?",
          "answer": "Choisissez la vectorisation de la carte bits, importez votre image et sélectionnez un préréglage de suivi approprié. Le convertisseur reconstruit les chemins vectoriels à partir des couleurs et des contours de l’image au lieu de simplement intégrer la carte bit originale."
        },
        {
          "question": "Quelle est la différence entre la vectorisation et l’intégration d’images ?",
          "answer": "La vectorisation reconstruit les graphismes vectoriels évolutifs et peut modifier leur apparence. L’intégration d’images préserve le contenu raster à l’intérieur d’un document SVG sans le rendre infiniment évolutif."
        },
        {
          "question": "Puis-je générer un favicon de site Web à partir d’un SVG ?",
          "answer": "- Oui, c’est vrai. Sélectionnez ICO comme format de sortie et choisissez les tailles d’icône requises. Un seul fichier ICO peut contenir plusieurs résolutions pour les icônes du site Web et d’autres applications compatibles."
        }
      ]
    }
  },
  "text-cleaner": {
    "zh-Hant": {
      "title": "線上文字清理工具 - 空白處理與換行格式化 | Tool4Furry",
      "description": "線上清理文字中的行尾空白、連續空行與換行符。支援即時預覽、保留縮排、進階清理規則、LF/CRLF 轉換及 TXT 下載，全部在瀏覽器本機完成。",
      "h1": "文字清理",
      "intro": "貼上文字，即時檢視清理結果。整理空白、空行和換行符，讓文字更整潔。",
      "steps": [
        "輸入文字：在左側編輯器輸入或貼上文字，右側即時顯示清理後的內容。",
        "快速清理：預設清理行尾空白、合併連續空行，並統一使用 LF 換行，同時保留行首縮排。",
        "進階調整：根據需要獨立控制行首/行尾空白、空行處理方式，以及 LF 或 CRLF 輸出。",
        "複製與下載：檢查結果後直接複製，或下載 UTF-8 TXT 檔案。"
      ],
      "limitations": [
        "支援普通 Unicode 文字的空白與換行清理，編輯器提供多行輸入、行號、選區及撤銷重做。",
        "快速模式預設清理行尾空白、合併連續空行並輸出 LF；不會預設移除正常的行首縮排。",
        "進階模式支援分別清理行首/行尾空白，空行可選擇保留、合併或刪除，並能選擇 LF 或 CRLF 輸出。",
        "輸入與結果即時更新。較大文字可能需要短暫處理時間，複製和下載不會使用尚未更新完成的舊結果。",
        "不再設定舊的 50 萬 UTF-16 程式碼單元固定上限；實際可處理規模取決於瀏覽器記憶體、編輯器與裝置效能，不保證任意體積均可處理。",
        "CodeMirror 編輯器採用規範化的內部換行表示，工具負責產生最終 LF/CRLF 輸出；不承諾保留原文字中混合使用的換行位元組。文字不會上傳伺服器或由本站持久儲存。"
      ],
      "faq": [
        {
          "question": "文字清理會刪除原來的縮排嗎？",
          "answer": "快速模式不會。它主要清理行尾空白和連續空行，同時保留行首縮排。如果確實需要刪除行首空白，可以在進階模式中主動開啟。"
        },
        {
          "question": "LF 和 CRLF 有什麼區別？",
          "answer": "它們是兩種常見的文字換行格式。LF 使用一個換行字元，CRLF 使用回車加換行。你可以在進階模式中選擇最終輸出格式，下載的 TXT 會使用選取的的換行符。"
        },
        {
          "question": "可以處理較長的文字嗎？",
          "answer": "可以。工具採用 CodeMirror 編輯器，不再使用舊的固定字元數量限制。實際處理速度和規模仍取決於瀏覽器及裝置資源，特別大的文字可能需要更長時間。"
        },
        {
          "question": "輸入的文字會上傳到伺服器嗎？",
          "answer": "不會。輸入、清理、預覽、複製和 TXT 產生均在目前瀏覽器中完成。Tool4Furry 不會接收或持久儲存這些文字。"
        }
      ]
    },
    "ja": {
      "title": "オンラインテキスト整形 - 空白・空行・改行コードの整理 | Tool4Furry",
      "description": "行末の空白や空行、改行コードを整理します。インデントを保持したまま変更内容を確認し、LF または CRLF の TXT ファイルとして保存できます。",
      "h1": "テキスト整形",
      "intro": "テキストを貼り付けると、整形後の内容をすぐ確認できます。行末の空白、空行、改行コードをブラウザー内で整理します。",
      "steps": [
        "テキストを入力する: テキストをエディタに貼り付けます。 クリーンな結果はそれと一緒に表示されます。",
        "クイックモードを使用する: ホワイトスペースを追跡し、連続空白行を破棄し、インデントを保存しながらLFラインのエンディングを生成します。",
        "高度な設定を調整します。:ホワイトスペース、ブランクライン、LF / CRLFのエンディングをリードし、追跡する方法を選択します。",
        "コピーまたはダウンロード: クリーンなテキストを見直し、それをコピーするか、またはUTF-8 TXTファイルをダウンロードします。"
      ],
      "limitations": [
        "複数行の編集、行番号、選択および undo/redo による Unicode テキストのクリーンアップを平らにサポートします。",
        "クイックモードは、ホワイトスペースを追跡し、連続空白行を崩壊させ、主要なインデントを維持しながらLFを出力します。",
        "高度モードは独立して白スペースを、保ちます/collapse/remove空白ラインおよび出力LFかCRLFを追跡できます。",
        "結果の更新を自動的に。大入力は時間がかかる場合があります。処理中に結果をコピーしたりダウンロードしたりすることはできません。",
        "以前の固定500,000 -code-unitの制限が削除されました。 実用的な容量は、ブラウザのメモリ、エディタのパフォーマンス、デバイスリソースによって異なります。",
        "エディタは、内部で行末を正規化します。クリーンアップエンジンは、選択したLF / CRLF出力を生成します。 元の混合ラインエンドバイトは保存されません。 テキストはアップロードや永続的なストレージなしでブラウザにとどまります。"
      ],
      "faq": [
        {
          "question": "テキストクリーナーは、私のインデントを削除しますか?",
          "answer": "クイックモードではありません。インデントのリードはデフォルトで保存されます。リーディングホワイトスペースを削除したい場合は、アドバンストモードでそのオプションを有効にします。"
        },
        {
          "question": "LFとCRLFの違いは何ですか?",
          "answer": "それらは一般的なテキストラインエンディングフォーマットです。LFは単一行フィード文字を使用しますが、CRLFはキャリッジリターンを行末にラインフィードを使用します。アドバンストモードを使用すると、ダウンロードしたテキストの出力形式を選択できます。"
        },
        {
          "question": "長いテキストを掃除できますか?",
          "answer": "はい。このツールは、CodeMirrorを使用し、以前の固定テキストの長さ制限を除外しません。 処理時間と実用的な容量は、お使いのブラウザやデバイスに依存します。"
        },
        {
          "question": "テキストはアップロードされますか?",
          "answer": "いいえ。編集、クリーンアップ、プレビュー、およびTXT生成はブラウザにローカルで行われます。 Tool4Furry テキストを受信または永続的に保存しません。"
        }
      ]
    },
    "ko": {
      "title": "온라인 텍스트 정리 및 줄바꿈 변환 | Tool4Furry",
      "description": "줄 끝 공백과 빈 줄을 정리하고 들여쓰기를 유지할 수 있습니다. 결과를 즉시 확인하고 LF 또는 CRLF를 선택해 TXT로 저장하세요.",
      "h1": "텍스트 정리",
      "intro": "텍스트를 붙여 넣고 정리된 결과를 즉시 확인하세요. 브라우저에서 공백, 빈 줄과 줄바꿈을 정리합니다.",
      "steps": [
        "텍스트 입력: 편집기에 입력하거나 붙여 넣으세요. 정리된 결과가 옆에 표시됩니다.",
        "빠른 모드: 들여쓰기를 유지하면서 줄 끝 공백과 연속 빈 줄을 정리하고 줄바꿈을 LF로 바꾸세요.",
        "고급 설정: 줄 앞뒤 공백, 빈 줄, LF와 CRLF 처리 방식을 정하세요.",
        "복사 또는 다운로드: 결과를 확인하고 복사하거나 UTF-8 TXT로 저장하세요."
      ],
      "limitations": [
        "Multiline 편집, 라인 번호, 선택 및 undo/redo로 일반 유니코드 텍스트 정리를 지원합니다.",
        "빠른 모드 트림 트레일 백스페이스, 연속 빈 라인과 출력 LF를 붕괴하면서 선도적 인 들여쓰기.",
        "진보된 형태는 자주적으로 정면 지도하고 트레일 백스페이스, keep/collapse/remove 공백 선 및 산출 LF 또는 CRLF를 적응시킬 수 있습니다.",
        "결과는 자동으로 갱신됩니다. 입력이 크면 처리에 시간이 걸릴 수 있으며, 처리 중에는 이전 결과를 복사하거나 다운로드할 수 없습니다.",
        "이전 고정 500,000 -code-unit 제한이 제거되었습니다. 실제 용량은 브라우저 메모리, 편집기 성능 및 장치 리소스에 따라 다릅니다.",
        "편집기는 내부 줄바꿈 형식을 정리하며, 정리 결과는 선택한 LF 또는 CRLF 형식으로 출력합니다. 여러 줄바꿈 형식이 섞여 있던 원본 바이트는 보존하지 않습니다. 텍스트는 업로드하거나 영구 저장하지 않고 브라우저에서 처리합니다."
      ],
      "faq": [
        {
          "question": "텍스트를 정리할 때 들여쓰기도 제거되나요?",
          "answer": "빠른 모드에서는 줄 앞의 들여쓰기를 유지합니다. 줄 앞 공백을 제거하려면 고급 모드에서 해당 옵션을 켜세요."
        },
        {
          "question": "LF와 CRLF의 차이는 무엇인가요?",
          "answer": "그들은 일반적인 텍스트 라인 종료 형식입니다. LF는 단일 선 피드 문자를 사용, 동안 CRLF 선 피드에 따라 운송 반환을 사용합니다. 고급 모드는 다운로드 된 텍스트에 대한 출력 형식을 선택할 수 있습니다."
        },
        {
          "question": "긴 텍스트도 정리할 수 있나요?",
          "answer": "예. 이 도구는 CodeMirror를 사용하고 더 이상 이전 고정 텍스트 길이 제한을 부과하지 않습니다. 처리 시간과 실용적인 용량은 브라우저 및 장치에 여전히 의존합니다."
        },
        {
          "question": "텍스트가 서버로 업로드되나요?",
          "answer": "아니요. 편집, 정리, 미리보기와 TXT 생성은 브라우저에서 진행합니다. Tool4Furry는 텍스트를 받거나 영구 저장하지 않습니다."
        }
      ]
    },
    "es": {
      "title": "Limpiador de texto en línea – Depurar y normalizar texto en línea | Tool4Furry",
      "description": "Pega texto, revisa los cambios y elige entre saltos de línea LF y CRLF.",
      "h1": "Limpiador de texto",
      "intro": "Pruebe su texto y vea una versión más limpia al instante. Tidy up whitespace, líneas en blanco y finales de línea en su navegador.",
      "steps": [
        "Escriba texto: Escribe o pega el texto en el editor. El resultado limpio aparece junto a él.",
        "Usar Modo rápido: Eliminar el espacio blanco que sigue, colapsar líneas en blanco consecutivas y producir finales de línea LF preservando la indentación.",
        "Ajuste Configuración avanzada: Elija cómo deben manejarse los finales de LF/ CRLF que conducen y siguen el espacio blanco, las líneas en blanco.",
        "Copiar o descargar: Revisar el texto limpio, copiarlo o descargar un archivo TXT UTF-8."
      ],
      "limitations": [
        "Soporta la limpieza simple Unicode texto con edición multilínea, números de línea, selección y deshacer/redo.",
        "El modo rápido recorta el espacio blanco que sigue, colapsa líneas y salidas en blanco consecutivos LF mientras preserva la indentación líder.",
        "El modo avanzado puede recortar de forma independiente el espacio blanco que conduce y sigue, mantener/collapse/remove líneas en blanco, y la salida LF o CRLF.",
        "Los resultados se actualizan automáticamente. Las entradas grandes pueden tardar algún tiempo, y los resultados de estalla no pueden copiarse o descargarse mientras se procesan.",
        "Se ha eliminado el límite fijo anterior 500,000 -code-unit. La capacidad práctica depende de la memoria del navegador, el rendimiento del editor y los recursos del dispositivo.",
        "El editor normaliza las terminaciones de línea internamente; el motor de limpieza genera la salida LF/ CRLF seleccionada. No se conservan los bytes originales de línea mixta. El texto permanece en su navegador sin subidas ni almacenamiento persistente."
      ],
      "faq": [
        {
          "question": "¿El limpiador de texto quitará mi indentación?",
          "answer": "No en modo rápido. La indentación líder se conserva por defecto. Si desea eliminar el espacio blanco líder, active esa opción en modo avanzado."
        },
        {
          "question": "¿Cuál es la diferencia entre LF y CRLF?",
          "answer": "Son formatos comunes de línea de texto. LF utiliza un solo personaje de línea, mientras que CRLF utiliza la devolución del carro seguido por el feed de línea. El modo avanzado le permite elegir el formato de salida para su texto descargado."
        },
        {
          "question": "¿Puedo limpiar texto largo?",
          "answer": "Sí. La herramienta utiliza CodeMirror y ya no impone el límite de longitud de texto fijo anterior. El tiempo de procesamiento y la capacidad práctica todavía dependen de su navegador y dispositivo."
        },
        {
          "question": "¿Mi texto está subido?",
          "answer": "No. Editar, limpiar, previsualizar y generar TXT ocurren localmente en su navegador. Tool4Furry no recibe o almacena constantemente su texto."
        }
      ]
    },
    "pt-BR": {
      "title": "Limpar texto online, espaços e quebras de linha | Tool4Furry",
      "description": "Remova espaços finais, trate linhas em branco e ajuste as quebras. Veja as alterações na hora, preserve recuos e baixe TXT em LF ou CRLF.",
      "h1": "Limpar texto",
      "intro": "Cole seu texto para ver uma versão limpa na hora. Ajuste espaços, linhas em branco e quebras de linha diretamente no navegador.",
      "steps": [
        "Insira texto: Digite ou colete texto no editor. O resultado limpo aparece ao lado dele.",
        "Utilize o modo rápido: Remova o espaço em branco da trail, colapse linhas em branco consecutivas e produz terminações de linhas LF, preservando a inserção.",
        "Ajustar as configurações avançadas: Escolha como devem ser manuseados espaços brancos dianteiros e traseiros, linhas em branco e terminações LF/CRLF.",
        "Copiar ou baixar: Revisar o texto limpo, copiá-lo ou baixar um arquivo UTF-8 TXT."
      ],
      "limitations": [
        "Suporta limpeza de texto simples de Unicode com edição multilínea, números de linhas, seleção e desativação.",
        "O modo rápido reduz o espaço em branco, desmorona linhas em branco consecutivas e produz LF, preservando a entrada principal.",
        "O modo avançado pode cortar de forma independente os espaços brancos dianteiros e traseiros, manter/colapsar/remover as linhas em branco e emitir LF ou CRLF.",
        "Os resultados atualizam-se automaticamente. As grandes entradas podem levar algum tempo e os resultados obsoletos não podem ser copiados ou baixados durante o processamento.",
        "O limite anterior fixo de 500.000 unidades de código foi removido. A capacidade prática depende da memória do navegador, do desempenho do editor e dos recursos do dispositivo.",
        "O editor normaliza os finais de linhas internamente; o motor de limpeza gera a saída LF/CRLF selecionada. Os bytes originais mistos de finais de linhas não são preservados. O texto permanece no seu navegador sem uploads ou armazenamento persistente."
      ],
      "faq": [
        {
          "question": "O Text Cleaner removerá a minha inscrição?",
          "answer": "Não no modo rápido. A inserção principal é preservada por padrão. Se você quiser remover o espaço branco principal, ativa essa opção no modo avançado."
        },
        {
          "question": "Qual é a diferença entre LF e CRLF?",
          "answer": "Eles são formatos comuns de texto que terminam as linhas. LF usa um único caracter de alimentação de linhas, enquanto CRLF usa retorno de carregamento seguido de alimentação de linhas."
        },
        {
          "question": "Posso limpar mensagens longas?",
          "answer": "Sim. A ferramenta usa CodeMirror e não impõe mais o limite de comprimento de texto fixo anterior. O tempo de processamento e a capacidade prática ainda dependem do seu navegador e dispositivo."
        },
        {
          "question": "A minha mensagem foi carregada?",
          "answer": "Não. Edição, limpeza, prévia e geração de TXT ocorrem localmente no seu navegador. Tool4Furry não recebe ou armazena persistentemente o seu texto."
        }
      ]
    },
    "de": {
      "title": "Text online bereinigen – Leerzeichen und Zeilenumbrüche | Tool4Furry",
      "description": "Entferne überflüssige Leerzeichen am Zeilenende und leere Zeilen. Prüfe Änderungen sofort, erhalte Einzüge und exportiere TXT mit LF oder CRLF.",
      "h1": "Text bereinigen",
      "intro": "Füge Text ein und sieh das bereinigte Ergebnis in der Vorschau. Räume Leerzeichen, leere Zeilen und Zeilenenden im Browser auf.",
      "steps": [
        "Text eingeben. Tippe oder füge deinen Text in den Editor ein. Das bereinigte Ergebnis erscheint daneben.",
        "Schnellmodus verwenden. Entferne Leerraum am Zeilenende, fasse aufeinanderfolgende Leerzeilen zusammen und gib Zeilenenden als LF aus. Einzüge bleiben erhalten.",
        "Einstellungen anpassen. Im erweiterten Modus kannst du Leerraum am Zeilenanfang und -ende, Leerzeilen sowie LF oder CRLF einstellen.",
        "Kopieren oder herunterladen. Prüfe und kopiere den bereinigten Text oder speichere ihn als UTF-8-TXT-Datei."
      ],
      "limitations": [
        "Bereinigt Unicode-Klartext. Der Editor bietet mehrzeilige Eingabe, Zeilennummern, Auswahl, Rückgängig und Wiederholen.",
        "Der Schnellmodus entfernt Leerraum am Zeilenende, fasst aufeinanderfolgende Leerzeilen zusammen und verwendet LF. Einzüge bleiben erhalten.",
        "Im erweiterten Modus kannst du Leerraum am Zeilenanfang und -ende unabhängig entfernen, Leerzeilen behalten, zusammenfassen oder löschen und LF oder CRLF ausgeben.",
        "Das Ergebnis aktualisiert sich automatisch. Große Eingaben können länger dauern. Währenddessen stehen veraltete Ergebnisse nicht zum Kopieren oder Download bereit.",
        "Die frühere feste Grenze von 500.000 Codeeinheiten gilt nicht mehr. Die praktische Kapazität hängt von Browserspeicher, Editorleistung und Gerät ab.",
        "Der Editor vereinheitlicht Zeilenenden intern. Die Ausgabe verwendet das gewählte LF- oder CRLF-Format. Gemischte ursprüngliche Zeilenenden werden nicht bytegenau erhalten. Der Text bleibt ohne Upload oder dauerhafte Speicherung im Browser."
      ],
      "faq": [
        {
          "question": "Gehen meine Einzüge beim Bereinigen verloren?",
          "answer": "Im Schnellmodus bleiben Einzüge standardmäßig erhalten. Um Leerraum am Zeilenanfang zu entfernen, aktiviere die entsprechende Option im erweiterten Modus."
        },
        {
          "question": "Was ist der Unterschied zwischen LF und CRLF?",
          "answer": "Beide sind gebräuchliche Zeilenenden. LF besteht aus einem Zeilenvorschub. CRLF setzt davor einen Wagenrücklauf. Wähle im erweiterten Modus das gewünschte Format für den Download."
        },
        {
          "question": "Kann ich lange Texte bereinigen?",
          "answer": "Ja. Das Tool verwendet CodeMirror. Die frühere feste Längengrenze gilt nicht mehr. Verarbeitungsgeschwindigkeit und Kapazität hängen weiterhin von Browser und Gerät ab."
        },
        {
          "question": "Wird mein Text hochgeladen?",
          "answer": "Nein. Bearbeitung, Bereinigung, Vorschau und TXT-Erstellung laufen lokal im Browser. Tool4Furry erhält den Text nicht und speichert ihn nicht dauerhaft."
        }
      ]
    },
    "fr": {
      "title": "Nettoyer les espaces et fins de ligne d’un texte en ligne | Tool4Furry",
      "description": "Nettoyez les espaces, les lignes vides et les fins de ligne. Prévisualisez les modifications avant de copier ou de télécharger le texte.",
      "h1": "Nettoyage de texte",
      "intro": "Collez un texte pour voir aussitôt une version nettoyée. Traitez les espaces, les lignes vides et les fins de ligne dans votre navigateur.",
      "steps": [
        "Entrez du texte : tapez ou collez du texte dans l’éditeur. Le résultat nettoyé apparaît à côté.",
        "Utilisez le mode rapide : supprimez l’espace blanc en arrière, effondre des lignes vides consécutives et produisez des extrémités de lignes LF tout en préservant l’indentation.",
        "Ajustez les paramètres avancés : Choisissez la manière dont les espaces blancs avant et arrière, les lignes vides et les extrémités LF/CRLF doivent être gérés.",
        "Copier ou télécharger : Revoir le texte nettoyé, le copier ou télécharger un fichier TXT UTF-8."
      ],
      "limitations": [
        "Prend en charge le nettoyage du texte Unicode simple avec l’édition multiline, les numéros de lignes, la sélection et l’annulation.",
        "Le mode rapide réduit l’espace blanc en arrière, effondre des lignes vides consécutives et génère des sorties LF tout en préservant l’indentation avant.",
        "Le mode avancé peut réduire indépendamment l’espace blanc avant et arrière, conserver/effondrer/enlever les lignes vides et produire LF ou CRLF.",
        "Les résultats sont mis à jour automatiquement. Les grandes entrées peuvent prendre un certain temps, et les résultats obsolètes ne peuvent pas être copiés ou téléchargés pendant le traitement.",
        "L’ancienne limite fixe de 500 000 unités de code a été supprimée. La capacité pratique dépend de la mémoire du navigateur, des performances de l’éditeur et des ressources de l’appareil.",
        "L’éditeur normalise les extrémités de lignes à l’intérieur ; le moteur de nettoyage génère la sortie LF/CRLF sélectionnée. Les octets de fin de ligne mixtes originaux ne sont pas conservés. Le texte reste dans votre navigateur sans envoi à un serveur ni stockage permanent."
      ],
      "faq": [
        {
          "question": "Le nettoyeur de texte supprimera-t-il mon indentation ?",
          "answer": "Pas en mode rapide. L’indentation principale est préservée par défaut. Si vous souhaitez supprimer l’espace blanc principal, activez cette option en mode Avancé."
        },
        {
          "question": "Quelle est la différence entre LF et CRLF ?",
          "answer": "Ce sont des formats de texte communs qui se terminent par des lignes. LF utilise un caractère unique pour l’alimentation en ligne, tandis que le CRLF utilise le retour du chargement suivi de l’alimentation en ligne. Le mode avancé vous permet de choisir le format de sortie pour votre texte téléchargé."
        },
        {
          "question": "Je peux nettoyer des messages longs ?",
          "answer": "- Oui, c’est vrai. L’outil utilise CodeMirror et n’impose plus la limite de longueur de texte fixe précédente. Le temps de traitement et la capacité pratique dépendent toujours de votre navigateur et de votre appareil."
        },
        {
          "question": "Mon texte est-il envoyé à un serveur ?",
          "answer": "L’édition, le nettoyage, l’aperçu et la génération TXT se font localement dans votre navigateur. Tool4Furry ne reçoit pas ou ne stocke pas constamment votre texte."
        }
      ]
    }
  },
  "text-diff": {
    "zh-Hant": {
      "title": "線上文字差異比對 - 逐行比較並顯示差異 | Tool4Furry",
      "description": "線上對比兩段文字，即時檢視新增、刪除和未變化的行。支援雙欄編輯、行號對照、忽略行尾空白、僅顯示變化及 TXT 差異報告下載，全部在瀏覽器本機完成。",
      "h1": "文字比對",
      "intro": "貼上兩段文字，即可檢視它們的區別。逐行定位新增與刪除內容，清楚瞭解每一處變化。",
      "steps": [
        "**輸入文字：** 在左右編輯器中分別輸入或貼上原文和新文字，工具會自動開始比較。",
        "**檢視差異：** 在下方檢視對應行號、新增和刪除標記，以及兩段文字中沒有變化的內容。",
        "**調整檢視：** 可以切換完整結果或僅顯示變化，也可以選擇忽略行尾空白差異。",
        "**複製與下載：** 將目前檢視的差異報告複製到剪貼簿，或下載為 UTF-8 TXT 檔案。"
      ],
      "limitations": [
        "支援普通 Unicode 文字的逐行對比，提供雙編輯器輸入、對應行號，以及新增、刪除和未變化內容的標記。",
        "可以檢視全部差異行，或僅顯示變化及其附近兩行上下文；隱藏的未變化內容不會被計入新增或刪除。",
        "支援忽略行尾空白。該選項隻影響行比對，不會直接修改原文或新文字。比較結果可以單獨提示末尾換行差異。",
        "比較在瀏覽器本機 Worker 中完成，採用有界計算時間；已移除舊的每側 10 萬字元及 4000 行硬限制，但複雜或過大的差異可能超時或超出裝置處理能力。",
        "複製和下載提供可讀 TXT 差異報告，包含對應行號、增刪標記及必要的比較資訊；它不是可直接應用的標準 Git Unified Diff Patch。",
        "編輯器會規範化輸入的換行字元，因此本工具適合逐行內容對比，不用於逐位元組校驗原始檔案換行編碼。所有文字均在目前瀏覽器本機處理，不上傳或持久儲存。"
      ],
      "faq": [
        {
          "question": "文字對比可以識別哪些變化？",
          "answer": "可以識別新增、刪除和未變化的文字行，並顯示原文與新文字對應的行號。對於插入一行的情況，工具會盡量保留其前後未變化的行，而不是將它們誤判為刪除和新增。"
        },
        {
          "question": "「忽略行尾空白」有什麼作用？",
          "answer": "開啟後，行末空格和 Tab 的差異不會單獨導致該行被標記為新增或刪除。原文和新文字仍然保留各自的實際內容，工具不會直接修改輸入。"
        },
        {
          "question": "可以下載 Git 補丁檔案嗎？",
          "answer": "目前提供的是人類可讀的 TXT 差異報告，可以檢視行號、新增和刪除內容，但它不是標準 Unified Diff Patch，不能保證直接用於 Git 或其他補丁工具。"
        },
        {
          "question": "輸入的文字會上傳到伺服器嗎？",
          "answer": "不會。文字編輯、差異計算、檢視結果和 TXT 報告產生均在目前瀏覽器中完成，Tool4Furry 不會接收或持久儲存輸入內容。"
        }
      ]
    },
    "ja": {
      "title": "オンラインテキスト差分比較 - 追加・削除行を確認 | Tool4Furry",
      "description": "2 つのテキストを並べ、追加・削除・変更なしの行を確認できます。行番号の表示や行末の空白を無視する設定、差分レポートの TXT 保存に対応します。",
      "h1": "テキスト差分比較",
      "intro": "2 つのテキストを貼り付けて変更内容を確認します。行ごとに比較し、追加と削除をすぐに見分けられます。",
      "steps": [
        "**両方のテキストを入力する** 元のバージョンと変更されたバージョンを2つのエディタに貼り付け、またはタイプします。 違いは自動的に計算されます。",
        "**変更箇所を確認する** 追加・削除・変更なしの行と、元のテキスト・変更後のテキストで対応する行番号を確認できます。",
        "**表示を調整する** すべての行を表示するか、変更箇所だけを表示するかを選べます。行末の空白を比較から除外することもできます。",
        "**コピーまたはダウンロード** 差分レポートをコピーするか、現在のビューを UTF-8 TXT ファイルとしてダウンロードします。"
      ],
      "limitations": [
        "Unicode のプレーンテキストを行ごとに比較できます。左右の入力欄は編集可能で、対応する行番号と、追加・削除・変更なしの区別を表示します。",
        "すべての行を表示したり、2つの周囲の文脈線でのみ変更を表示したりします。 非表示に変更されていない行は、追加または削除としてカウントされません。",
        "行末の空白を無視する設定は比較方法だけを変え、入力内容には手を加えません。ファイル末尾の改行の違いは、別途表示することがあります。",
        "比較は、ローカルブラウザのワーカーで実行され、実行時間を制限します。 以前の100,000 -characterと4,000 - ラインの制限が削除されましたが、非常に複雑な比較は、利用可能なデバイスリソースをタイムアウトまたは上回る可能性があります。",
        "コピーしてダウンロードすると、行番号、マーカーの変更、比較の詳細と読みやすいTXTの違いレポートが生成されます。適用可能なGit Unified Diffパッチではありません。",
        "エディタは入力行エンディングを正規化しているため、このツールは元のバイトレベルの行エンディングエンコーディングを保存するのではなく、ラインコンテンツを比較します。テキストはアップロードや永続的なストレージなしでローカルで処理されます。"
      ],
      "faq": [
        {
          "question": "どのような違いを検出できますか？",
          "answer": "追加・削除・変更なしの行を判定し、前後のテキストでそれぞれの位置を示します。行が挿入された場合も、前後で一致する行は変更なしとして扱います。"
        },
        {
          "question": "「行末の空白を無視」とは何ですか？",
          "answer": "行末のスペースやタブだけが異なる行を、追加や削除として数えない設定です。どちらの入力テキストも変更しません。"
        },
        {
          "question": "Gitパッチをダウンロードできますか?",
          "answer": "現在ではありません。ダウンロードは、Gitまたはパッチツールを使用して直接アプリケーション用に意図されている標準の統一された差分パッチではなく、読みやすいTXTの違いレポートです。"
        },
        {
          "question": "テキストはアップロードされますか?",
          "answer": "いいえ。エディタ、比較、TXTレポート生成はブラウザでローカルに実行されます。Tool4Furryはテキストを受信または永続的に保存しません。"
        }
      ]
    },
    "ko": {
      "title": "온라인 텍스트 비교 · 줄 단위 변경 확인 | Tool4Furry",
      "description": "두 텍스트를 나란히 비교하여 추가, 삭제, 변경 없는 줄을 확인하세요. 줄 번호를 보고 줄 끝 공백을 무시하거나 TXT 비교 보고서를 다운로드할 수 있습니다.",
      "h1": "텍스트 비교",
      "intro": "두 버전의 텍스트를 붙여 넣고 변경 사항을 확인하세요. 줄별로 추가 및 삭제된 부분을 바로 찾을 수 있습니다.",
      "steps": [
        "**두 텍스트 입력:** 원본과 수정본을 각 편집기에 붙여 넣거나 입력하세요. 변경 사항을 자동으로 계산합니다.",
        "**변경 확인:** 추가, 삭제, 변경 없는 줄을 원본과 수정본의 줄 번호와 함께 확인하세요.",
        "**보기 조정:** 전체 줄 또는 변경 부분만 표시하고, 필요하면 줄 끝 공백을 무시하세요.",
        "**복사 또는 다운로드:** 비교 보고서를 복사하거나 현재 보기를 UTF-8 TXT로 저장하세요."
      ],
      "limitations": [
        "일반 유니코드 텍스트의 라인별 비교를 지원하며, 두 개의 편집 가능한 패널, 일치 라인 번호 및 추가, 제거 또는 변경되지 않은 마커가 있습니다.",
        "모든 줄을 보거나 변경된 줄과 주변 문맥 두 줄만 표시할 수 있습니다. 숨긴 줄은 변경되지 않은 줄이므로 추가·삭제 수에 포함되지 않습니다.",
        "trailing-whitespace 옵션 변경 라인은 소스를 수정하지 않고 일치합니다. End-of-file newline 차이는 별도로보고 될 수 있습니다.",
        "비교는 경계된 실행 시간을 가진 국부적으로 브라우저 노동자에서 뛰습니다. 이전 100,000 -character와 4,000 - 선 한계는 제거되었습니다, 그러나 아주 복잡한 비교는 유효한 장치 자원을 초과할지도 모릅니다.",
        "복사와 다운로드는 줄 번호, 변경 표시, 비교 세부 정보를 담은 읽기용 TXT 보고서를 만듭니다. Git에서 바로 적용할 수 있는 Unified Diff 패치 형식은 지원하지 않습니다.",
        "편집기는 입력 라인 종료를 정상화, 그래서이 도구는 원래 바이트 레벨 라인 종료 인코딩을 보존하는 것보다 라인 콘텐츠를 비교합니다. 텍스트는 업로드 또는 영구 저장없이 로컬로 처리됩니다."
      ],
      "faq": [
        {
          "question": "어떤 차이를 찾을 수 있나요?",
          "answer": "그것은 추가, 제거 및 변경되지 않은 줄을 식별, 두 버전에서 자신의 위치를 보여줍니다. 라인 삽입은 잘못된 표시보다 오히려 주위에 일치 선을 보존해야합니다."
        },
        {
          "question": "‘줄 끝 공백 무시’는 어떻게 작동하나요?",
          "answer": "라인 추가 또는 제거로 처리 된 라인의 끝에서 공백이나 탭의 차이를 방지합니다. 원래 텍스트가 수정됩니다."
        },
        {
          "question": "Git 패치를 내려받을 수 있나요?",
          "answer": "현재는 지원하지 않습니다. 다운로드 결과는 읽기용 TXT 비교 보고서입니다. Git이나 패치 도구로 바로 적용하는 표준 Unified Diff 형식은 제공하지 않습니다."
        },
        {
          "question": "입력한 텍스트가 서버로 업로드되나요?",
          "answer": "아니요. 두 편집기, 비교 처리와 TXT 보고서 생성은 모두 브라우저에서 실행됩니다. Tool4Furry는 텍스트를 받거나 영구 저장하지 않습니다."
        }
      ]
    },
    "es": {
      "title": "Comparador de textos en línea – Ver diferencias línea por línea | Tool4Furry",
      "description": "Edita ambas versiones, revisa las diferencias y exporta un informe legible.",
      "h1": "Comparador de textos",
      "intro": "Pruebe dos versiones de su texto y vea qué cambió. Compare líneas, encuentre adiciones y eliminaciones, y revise las diferencias al instante.",
      "steps": [
        "**Introduzca ambos textos** Pruebe o escriba las versiones originales y revisadas en los dos editores. Las diferencias se calculan automáticamente.",
        "**Cambios de examen** Examinar líneas agregadas, eliminadas y sin cambios con sus correspondientes números de línea originales y revisados.",
        "**Ajuste la vista** Cambiar entre todas las líneas y cambios solamente, o permitir la opción de ignorar el espacio blanco que sigue.",
        "**Copiar o descargar** Copia el informe de la diferencia o descarga la vista actual como un archivo TXT UTF-8."
      ],
      "limitations": [
        "Soporta la comparación line-by-line del texto llano Unicode, con dos paneles editables, números de línea coincidentes y marcadores añadidos, eliminados o no cambiados.",
        "Ver todas las líneas o mostrar sólo cambios con dos líneas de contexto circundantes. Las líneas ocultas sin cambios no se cuentan como adiciones o absorciones.",
        "La opción del espacio-blanco de rastreo cambia la línea que coincide sin modificar ninguna fuente. Las diferencias de línea nueva de fin de archivo pueden ser reportadas por separado.",
        "Comparación se ejecuta en un navegador local Trabajador con tiempo de ejecución atado. El anterior 100,000 -caraacter y 4,000 - se han eliminado los límites de línea, pero las comparaciones muy complejas pueden darse tiempo o exceder los recursos disponibles del dispositivo.",
        "Copiar y descargar produce un informe de diferencia TXT legible con números de línea, marcadores de cambio y detalles de comparación. No es un parche Git Unified Diff aplicable.",
        "El editor normaliza los finales de la línea de entrada, por lo que esta herramienta compara el contenido de la línea en lugar de preservar la codificación original de línea de nivel secundario. El texto se procesa localmente sin cargas ni almacenamiento persistente."
      ],
      "faq": [
        {
          "question": "¿Qué tipos de diferencias pueden detectar Diff Texto?",
          "answer": "Se identifican líneas agregadas, eliminadas y sin cambios, mostrando sus posiciones en ambas versiones. La inserción de una línea debe preservar las líneas de coincidencia alrededor en lugar de marcarlos incorrectamente como reemplazados."
        },
        {
          "question": "¿Qué hace «Ignorar espacios en blanco al final»?",
          "answer": "Evita que las diferencias de espacios o tabulaciones al final de una línea se cuenten como adiciones o eliminaciones. Ninguno de los dos textos se modifica."
        },
        {
          "question": "¿Puedo descargar un parche de Git?",
          "answer": "Actualmente no. La descarga es un reporte de diferencia TXT legible, no un parche de Diff Unificado estándar destinado a aplicación directa con Git o herramientas de parche."
        },
        {
          "question": "¿Están cargados mis textos?",
          "answer": "No. Ambos editores, la comparación y la generación de informes TXT funcionan localmente en su navegador. Tool4Furry no recibe ni almacena el texto de manera persistente."
        }
      ]
    },
    "pt-BR": {
      "title": "Comparar textos online linha por linha | Tool4Furry",
      "description": "Compare dois textos lado a lado e veja linhas adicionadas, removidas e iguais. Confira a numeração, ignore espaços finais e baixe um relatório TXT.",
      "h1": "Comparar textos",
      "intro": "Cole duas versões do texto e veja o que mudou. Compare as linhas, encontre inclusões e exclusões e confira as diferenças na hora.",
      "steps": [
        "**Insira ambos os textos** Coloque ou escreva as versões originais e revisadas nos dois editores. As diferenças são calculadas automaticamente.",
        "**Revisão das alterações** Examinar as linhas adicionadas, removidas e inalteradas com os respectivos números de linhas originais e revisados.",
        "**Ajustar a visão** Passe entre todas as linhas e apenas as alterações, ou ativar a opção de ignorar o espaço branco traseiro.",
        "**Copiar ou baixar** Copiar o relatório de diferença ou baixar a visão atual como um arquivo UTF-8 TXT."
      ],
      "limitations": [
        "Suporta comparação linha por linha de texto Unicode simples, com dois painéis editáveis, números de linhas correspondentes e marcadores adicionados, removidos ou inalterados.",
        "Veja todas as linhas ou mostre apenas alterações com duas linhas de contexto circundantes. Linhas ocultas inalteradas não são contadas como adições ou removimentos.",
        "A opção trailing-whitespace altera a correspondência de linha sem modificar nenhuma das fontes. As diferenças de linha nova no final do arquivo podem ser relatadas separadamente.",
        "A comparação é executada em um navegador local Worker com tempo de execução limitado. Os limites anteriores de 100.000 caracteres e 4.000 linhas foram removidos, mas comparações muito complexas podem demorar ou exceder os recursos disponíveis do dispositivo.",
        "Ao copiar ou baixar, você obtém um relatório de diferenças em TXT, com números de linha, indicadores de alterações e detalhes da comparação. O relatório não pode ser aplicado como patch Git Unified Diff.",
        "O editor padroniza as quebras de linha na entrada. A comparação considera o conteúdo de cada linha e não preserva a codificação original das quebras no nível dos bytes. O texto é processado no navegador, sem envio a servidores nem armazenamento persistente."
      ],
      "faq": [
        {
          "question": "Que tipos de diferenças podem ser detectadas por Text Diff?",
          "answer": "A comparação identifica linhas adicionadas, removidas e inalteradas e mostra sua posição nas duas versões. Ao inserir uma linha, o resultado mantém as linhas iguais ao redor como correspondências e evita marcá-las incorretamente como substituições."
        },
        {
          "question": "O que faz a Ignorar o Espaço Branco?",
          "answer": "Impede que diferenças em espaços ou guias nas extremidades de linhas sejam tratadas como adições ou removimentos de linhas. Nenhum texto original é modificado."
        },
        {
          "question": "Posso baixar um patch Git?",
          "answer": "O download é um relatório de diferença TXT legível, não um patch Unified Diff padrão destinado à aplicação direta com Git ou ferramentas de patch."
        },
        {
          "question": "As minhas mensagens de texto estão carregadas?",
          "answer": "Não. Os editores, a comparação e a geração do relatório TXT funcionam localmente no navegador. O Tool4Furry não recebe nem armazena o texto de forma persistente."
        }
      ]
    },
    "de": {
      "title": "Texte online vergleichen – Unterschiede Zeile für Zeile | Tool4Furry",
      "description": "Vergleiche zwei Texte nebeneinander. Sieh hinzugefügte, entfernte und unveränderte Zeilen, ignoriere bei Bedarf Leerzeichen am Zeilenende und exportiere einen TXT-Bericht.",
      "h1": "Texte vergleichen",
      "intro": "Füge zwei Textversionen ein und sieh sofort, was sich geändert hat. Vergleiche einzelne Zeilen und erkenne Ergänzungen und Löschungen.",
      "steps": [
        "**Beide Texte eingeben** Füge das Original und die überarbeitete Fassung in die beiden Editoren ein. Die Unterschiede werden automatisch ermittelt.",
        "**Änderungen prüfen** Sieh hinzugefügte, entfernte und unveränderte Zeilen mit ihren Nummern in beiden Fassungen.",
        "**Ansicht einstellen** Zeige alle Zeilen oder nur Änderungen an. Leerraum am Zeilenende kannst du beim Vergleich ignorieren.",
        "**Kopieren oder herunterladen** Kopiere den Vergleichsbericht oder lade die aktuelle Ansicht als UTF-8-TXT-Datei herunter."
      ],
      "limitations": [
        "Vergleicht Unicode-Klartext Zeile für Zeile in zwei bearbeitbaren Bereichen. Zeilennummern und Markierungen zeigen hinzugefügte, entfernte und unveränderte Zeilen.",
        "Zeige alle Zeilen oder nur Änderungen mit zwei Kontextzeilen an. Ausgeblendete unveränderte Zeilen zählen nicht als Ergänzungen oder Löschungen.",
        "„Leerraum am Zeilenende ignorieren“ beeinflusst den Vergleich, ohne die Quellen zu ändern. Unterschiede beim letzten Zeilenumbruch können separat angezeigt werden.",
        "Der Vergleich läuft in einem lokalen Browser-Worker mit Zeitlimit. Die früheren Grenzen von 100.000 Zeichen und 4.000 Zeilen wurden entfernt. Aufwendige Vergleiche können dennoch Zeit- oder Geräteressourcen überschreiten.",
        "Kopieren und Download liefern einen lesbaren TXT-Bericht mit Zeilennummern, Markierungen und Vergleichsdetails. Das Format lässt sich nicht als Unified-Diff-Patch anwenden.",
        "Der Editor vereinheitlicht Zeilenenden. Verglichen werden Zeileninhalte, ohne die ursprüngliche Kodierung der Zeilenenden bytegenau zu erhalten. Der Text bleibt ohne Upload oder dauerhafte Speicherung im Browser."
      ],
      "faq": [
        {
          "question": "Welche Unterschiede erkennt der Textvergleich?",
          "answer": "Er zeigt hinzugefügte, entfernte und unveränderte Zeilen mit ihrer Position in beiden Fassungen. Beim Einfügen bleiben passende Nachbarzeilen als unverändert erkennbar."
        },
        {
          "question": "Wozu dient „Leerraum am Zeilenende ignorieren“?",
          "answer": "Unterschiedliche Leerzeichen oder Tabulatoren am Zeilenende zählen damit nicht als Ergänzung oder Löschung. Die Quelltexte bleiben unverändert."
        },
        {
          "question": "Kann ich einen Git-Patch herunterladen?",
          "answer": "Der Download liefert einen lesbaren TXT-Vergleichsbericht. Er lässt sich nicht als Standard-Patch mit Git oder anderen Patch-Werkzeugen anwenden."
        },
        {
          "question": "Werden meine Texte hochgeladen?",
          "answer": "Nein. Editoren, Vergleich und TXT-Erstellung laufen lokal im Browser. Tool4Furry erhält die Texte nicht und speichert sie nicht dauerhaft."
        }
      ]
    },
    "fr": {
      "title": "Comparer deux textes ligne par ligne en ligne | Tool4Furry",
      "description": "Collez deux textes et repérez les lignes ajoutées, supprimées ou modifiées dans un aperçu comparatif.",
      "h1": "Comparaison de textes",
      "intro": "Collez deux versions d’un texte pour voir ce qui a changé. Comparez-les ligne par ligne et repérez immédiatement les ajouts et suppressions.",
      "steps": [
        "**Entrez les deux textes** Collez ou tapez les versions originales et révisées dans les deux éditeurs. Les différences sont calculées automatiquement.",
        "**Révision des modifications** Examinez les lignes ajoutées, supprimées et inchangées avec leurs numéros de lignes originaux et révisés correspondants.",
        "**Ajustez la vue** Passer entre toutes les lignes et les changements uniquement, ou activer l’option d’ignorer l’espace blanc trail.",
        "**Copier ou télécharger** Copiez le rapport de différence ou téléchargez la vue actuelle en tant que fichier TXT UTF-8."
      ],
      "limitations": [
        "Prend en charge la comparaison ligne par ligne du texte Unicode ordinaire, avec deux panneaux éditables, des numéros de lignes correspondants et des marqueurs ajoutés, supprimés ou inchangés.",
        "Afficher toutes les lignes ou afficher uniquement les modifications avec deux lignes de contexte environnantes. Les lignes inchangées cachées ne sont pas comptabilisées comme des ajouts ou des suppressions.",
        "L’option espace-blanc trailing modifie la correspondance des lignes sans modifier aucune des sources. Les différences de nouvelle ligne de fin de dossier peuvent être signalées séparément.",
        "La comparaison est exécutée dans un navigateur local Worker avec un temps d’exécution limité. Les limites précédentes de 100 000 caractères et de 4 000 lignes ont été supprimées, mais des comparaisons très complexes peuvent dépasser ou dépasser les ressources disponibles de l’appareil.",
        "La copie et le téléchargement produisent un rapport de différence TXT lisible avec des numéros de lignes, des marqueurs de changement et des détails de comparaison. Il ne s’agit pas d’un correctif Git Unified Diff applicable.",
        "L’éditeur normalise les extrémités des lignes d’entrée, de sorte que cet outil compare le contenu des lignes plutôt que de préserver le codage d’origine des extrémités des lignes au niveau des octets. Le texte est traité localement sans envoi à un serveur ni stockage permanent."
      ],
      "faq": [
        {
          "question": "Quels types de différences peut- on détecter ?",
          "answer": "Il identifie les lignes ajoutées, supprimées et inchangées, montrant leurs positions dans les deux versions. L’insertion d’une ligne devrait préserver les lignes correspondantes autour de celle-ci plutôt que de les marquer incorrectement comme ayant été remplacées."
        },
        {
          "question": "Qu’est-ce que fait Ignorer l’espace blanc qui suit ?",
          "answer": "Il empêche que les différences dans les espaces ou les onglets aux extrémités des lignes soient traitées comme des ajouts ou des suppressions de lignes. Aucun des textes originaux n’a été modifié."
        },
        {
          "question": "Je peux télécharger un patch Git ?",
          "answer": "Pas pour le moment. Le téléchargement est un rapport de différence TXT lisible, pas un patch Unified Diff standard destiné à une application directe avec Git ou des outils de patch."
        },
        {
          "question": "Mes textes sont-ils envoyés à un serveur ?",
          "answer": "Non, les deux éditeurs, la génération de rapports de comparaison et TXT sont exécutés localement dans votre navigateur. Tool4Furry ne reçoit pas ou ne stocke pas constamment le texte."
        }
      ]
    }
  },
  "timestamp-converter": {
    "zh-Hant": {
      "title": "線上時間戳記轉換工具 - Unix 秒、毫秒與日期轉換 | Tool4Furry",
      "description": "線上轉換 Unix 時間戳記與日期，支援秒、毫秒、ISO 8601、UTC 和本機時間。提供日期時間選擇器、時區顯示、夏令時校驗及一鍵複製，全部在瀏覽器本機完成。",
      "h1": "時間戳記轉換",
      "intro": "在 Unix 時間戳記和日期之間自由轉換。精確到毫秒，清楚檢視 UTC、本機時間及不同時間格式。",
      "steps": [
        "**選擇方向：** 切換「時間戳記 → 日期」或「日期 → 時間戳記」。首次開啟時提供固定的英文日期示例。",
        "**輸入時間：** 輸入明確單位的 Unix 秒或毫秒，或使用日期與時間選擇器填寫日期。日期輸入可選擇 UTC 或瀏覽器本機時區。",
        "**檢視轉換：** 工具自動產生 Unix 秒、Unix 毫秒、ISO 8601、UTC 和本機時間。進階模式還可輸入帶偏移的 ISO，或額外檢視指定 IANA 時區。",
        "**複製結果：** 檢查結果後，按一下對應格式旁的複製圖示。也可以透過「目前時間」和「載入示例」快速填入時間。"
      ],
      "limitations": [
        "支援 Unix 秒與毫秒的明確轉換。秒數允許最多三位小數，毫秒使用整數；不根據時間戳記長度自動猜測單位。",
        "支援日期與毫秒精度時間的結構化輸入，日期選擇器使用公曆四位年份 0001–9999。進階 ISO 輸入要求 Z 或明確的 ±HH:MM 偏移。",
        "支援 UTC 和瀏覽器本機時區輸入。進階模式可按有效 IANA 時區額外展示時間，但該功能不提供任意 IANA 時區的日期反向輸入。",
        "Unix 時間戳記可包含負值。計算遵循 JavaScript Date 可表示範圍，最大為絕對值 8,640,000,000,000,000 毫秒；超出範圍或無法用四位年份輸入的時刻需要使用相應支援的時間表示。",
        "不支援閏秒。對於夏令時導致的不存在本機時間會拒絕轉換；重複的本機時間需要透過帶明確偏移的 ISO 輸入消除歧義。歷史及未來時區結果取決於瀏覽器所提供的時區資料。",
        "所有結果代表同一個絕對時刻，時區隻影響日期展示或本機日曆輸入的解釋。轉換、校驗與結果複製均在瀏覽器本機完成，不上傳或持久儲存資料。"
      ],
      "faq": [
        {
          "question": "Unix 時間戳記的秒和毫秒有什麼區別？",
          "answer": "Unix 秒錶示從 1970 年 1 月 1 日 00:00:00 UTC 起經過的秒數，Unix 毫秒則以千分之一秒為單位。同一時刻的毫秒值通常是秒數值的 1000 倍。工具需要明確選擇單位，不會透過數字位數猜測。"
        },
        {
          "question": "時間戳記和日期轉換會丟失毫秒嗎？",
          "answer": "在支援的範圍內不會。工具使用整數毫秒錶示時刻，Unix 秒允許最多三位小數。例如 1704067200.123 秒對應 1704067200123 毫秒，轉換後可保留 .123 的精度。"
        },
        {
          "question": "UTC、本機時間和 IANA 時區有什麼區別？",
          "answer": "UTC 是統一的時間基準，本機時間使用目前瀏覽器的時區。IANA 時區如 Asia/Shanghai 或 America/New_York 包含相應的時區規則。選擇不同的結果展示時區不會改變原始 Unix 時刻；但在輸入日期時，選擇 UTC 或本機時區會決定日期應如何解釋。"
        },
        {
          "question": "為什麼某些本機時間無法轉換？",
          "answer": "夏令時調整可能導致某段本機時間不存在，或者同一鐘錶時間出現兩次。工具會拒絕不存在或有歧義的時間，避免產生誤導結果。遇到重複時間時，可以在進階模式中輸入帶明確 UTC 偏移的 ISO 8601。"
        }
      ]
    },
    "ja": {
      "title": "オンラインタイムスタンプ変換 - Unix 時刻・日付・タイムゾーン | Tool4Furry",
      "description": "Unix タイムスタンプと日時を相互変換します。秒、ミリ秒、ISO 8601、UTC、ローカル時刻に対応し、日時の選択やタイムゾーン指定、結果のコピーができます。",
      "h1": "タイムスタンプ変換",
      "intro": "Unix タイムスタンプと日付をミリ秒単位で相互変換します。UTC、ローカル時刻など、使いたい形式ですぐに確認できます。",
      "steps": [
        "**変換方向を選ぶ** タイムスタンプから日時に変換するか、日時からタイムスタンプに変換するかを選びます。付属のサンプルから試すこともできます。",
        "**値を入力する** Unix 秒または Unix ミリ秒を入力するか、日付と時刻を指定します。日時の入力には UTC または端末のローカルタイムゾーンを使えます。",
        "**変換結果を確認する** Unix 秒、Unix ミリ秒、ISO 8601、UTC、ローカル時刻を確認できます。詳細モードでは、オフセット付き ISO 8601 の入力や IANA タイムゾーンの結果表示もできます。",
        "**値をコピーする** 必要な結果だけをコピーできます。現在時刻やサンプルを入力欄に読み込むこともできます。"
      ],
      "limitations": [
        "Unix 秒と Unix ミリ秒に対応します。秒は小数第 3 位まで、ミリ秒は整数で入力できます。桁数から単位を推測することはありません。",
        "西暦 0001〜9999 年の日付とミリ秒単位の時刻を入力できます。詳細モードの ISO 入力には `Z` または明示的な `±HH:MM` 形式のオフセットが必要です。",
        "日時の入力には UTC またはブラウザーのローカルタイムゾーンを使えます。詳細モードでは IANA タイムゾーンを追加で表示できます。任意の IANA タイムゾーンのローカル日時を入力する機能はありません。",
        "JavaScript の Date が扱う ±8,640,000,000,000,000 ミリ秒の範囲で、負のタイムスタンプも変換できます。一部の日時は西暦 4 桁の入力欄では指定できません。",
        "うるう秒には対応していません。夏時間への切り替えで存在しない時刻は拒否し、同じ時刻が 2 度現れる場合は ISO 形式でオフセットを明示する必要があります。過去や将来の取り扱いはブラウザーのタイムゾーンデータに従います。",
        "すべての出力形式が同じ時点を表します。表示先のタイムゾーンは時刻の表記に、入力時のタイムゾーンは日時の解釈に影響します。処理はブラウザー内で行い、データのアップロードや永続保存は行いません。"
      ],
      "faq": [
        {
          "question": "Unix 秒と Unix ミリ秒はどう違いますか？",
          "answer": "Unix 秒は 1970 年 1 月 1 日 00:00:00 UTC から経過した秒数です。Unix ミリ秒は同じ基準時点から経過したミリ秒数です。入力時に使う単位を指定してください。"
        },
        {
          "question": "変換してもミリ秒は保持されますか？",
          "answer": "対応範囲内で保持されます。時点はミリ秒の整数として扱い、Unix 秒の入力は小数第 3 位まで受け付けます。たとえば、1704067200.123 秒は 1704067200123 ミリ秒です。"
        },
        {
          "question": "UTC、ローカル時刻、IANA タイムゾーンはどう違いますか？",
          "answer": "UTC は時刻の共通基準です。ローカル時刻はブラウザーのタイムゾーン設定に、IANA タイムゾーンは Asia/Shanghai や America/New_York など地域ごとの規則に従います。表示時のタイムゾーンを切り替えても時点は変わりません。入力時のタイムゾーンは、指定した日時の解釈に影響します。"
        },
        {
          "question": "ローカル日時を入力できないことがあるのはなぜですか？",
          "answer": "夏時間の切り替えで、時計上の時刻が飛んだり、同じ時刻が 2 度現れたりします。誤った時点を自動選択しないよう、どちらの場合も入力を拒否します。時点を特定するには、詳細モードでオフセット付きの ISO 8601 日時を入力してください。"
        }
      ]
    },
    "ko": {
      "title": "유닉스 타임스탬프 변환 · 초와 밀리초 | Tool4Furry",
      "description": "유닉스 타임스탬프와 날짜를 양방향으로 변환하세요. 초, 밀리초, ISO 8601, UTC 및 현지 시간을 지원하며 날짜·시간 선택과 복사가 가능합니다.",
      "h1": "타임스탬프 변환기",
      "intro": "유닉스 타임스탬프와 날짜를 밀리초 단위로 변환합니다. UTC와 현지 시간 등 여러 표현을 한눈에 확인하세요.",
      "steps": [
        "**방향 선택:** 타임스탬프를 날짜로 바꿀지, 날짜를 타임스탬프로 바꿀지 선택하세요. 영어 예제를 불러올 수도 있습니다.",
        "**값 입력:** 유닉스 초나 밀리초, 또는 날짜와 정확한 시각을 입력하세요. 달력 입력은 UTC 또는 브라우저 현지 시간대를 사용할 수 있습니다.",
        "**결과 확인:** 유닉스 초, 밀리초, ISO 8601, UTC와 현지 시간을 확인하세요. 고급 모드에서는 오프셋이 포함된 ISO 입력과 추가 IANA 시간대 표시도 가능합니다.",
        "**값 복사:** 각 결과를 개별적으로 복사하거나 현재 시각 또는 예제를 입력에 채우세요."
      ],
      "limitations": [
        "Unix 초와 밀리초 중 하나를 직접 선택합니다. 초는 소수점 아래 세 자리까지 지원하고 밀리초는 정수만 입력할 수 있습니다. 숫자의 자릿수로 단위를 추정하지 않습니다.",
        "구조화된 달력 날짜와 밀리 초 정밀도 시간 입력을 4 자리 Gregorian 년 0001 – 9999 지원하십시오. 진보된 ISO 입력은 Z 또는 명백한 ±HH를 요구합니다: MM 분파.",
        "달력 입력에는 UTC 또는 브라우저의 현지 시간대를 사용할 수 있습니다. 고급 모드에서는 유효한 IANA 시간대를 추가로 표시할 수 있지만, 임의의 IANA 시간대를 적용한 날짜를 달력에 직접 입력할 수는 없습니다.",
        "JavaScript Date가 지원하는 ±8,640,000,000,000,000밀리초 범위에서 음수 타임스탬프도 처리할 수 있습니다. 이 범위에 들어가더라도 일부 값은 네 자리 연도를 사용하는 달력에서 입력할 수 없습니다.",
        "Leap seconds는 지원되지 않습니다. 일광 절약 전환에 의해 발생하지 않은 현지 시간은 거부되며 주변 반복 시간이 명시된 ISO 오프셋이 필요합니다. 역사와 미래 영역 규칙은 브라우저 시간대 데이터에 달려 있습니다.",
        "모든 출력 형식은 동일한 순간을 설명합니다. 표시 영역은 인간 읽기 쉬운 시간에 영향을 미칩니다. 선택한 영역은 일정 입력이 해석을 결정하는 동안. 업로드 또는 지속 가능한 저장없이 브라우저에서 처리 숙박."
      ],
      "faq": [
        {
          "question": "Unix 초와 밀리초의 차이는 무엇인가요?",
          "answer": "Unix 초는 1970년 1월 1일 00:00:00 UTC부터 지난 초이며 Unix 밀리초는 같은 시점부터 지난 1,000분의 1초 단위입니다. 값의 자릿수로 단위를 추정하지 않으므로 사용자가 직접 선택해야 합니다."
        },
        {
          "question": "타임스탬프를 변환할 때 밀리초를 보존하나요?",
          "answer": "예. 지원 범위 내에서 시점을 정수 밀리초로 나타내며 Unix 초는 소수점 아래 세 자리까지 입력할 수 있습니다. 예를 들어 1704067200.123초는 1704067200123밀리초입니다."
        },
        {
          "question": "UTC, 현지 시간, IANA 시간대는 어떻게 다른가요?",
          "answer": "UTC는 시각의 공통 기준입니다. 현지 시간은 브라우저에 설정된 시간대를 따릅니다. Asia/Shanghai, America/New_York와 같은 IANA 시간대는 지역별 규칙을 적용합니다. 결과 표시 시간대를 바꾸어도 시점 자체는 같지만, 달력 입력 시간대의 선택은 입력 날짜의 해석에 영향을 줍니다."
        },
        {
          "question": "일부 현지 날짜 또는 시간을 입력할 수 없는 이유는 무엇인가요?",
          "answer": "일광 절약 전환은 현지 시간 비효율적 또는 두 번 발생하기 위해 동일한 시계 시간을 일으킬 수 있습니다. 이 도구는 잠재적으로 잘못된 타임스탬프를 선택하는 것보다이 경우를 거부합니다. ISO 8601 값과 고급 모드를 사용하여 주변을 해결하기 위해 명시적 오프셋을 포함합니다."
        }
      ]
    },
    "es": {
      "title": "Conversor de marcas de tiempo en línea – Unix, ISO 8601, UTC y hora local | Tool4Furry",
      "description": "Convierte entre marcas de tiempo Unix y fechas ISO, UTC o locales.",
      "h1": "Conversor de marcas de tiempo",
      "intro": "Convierte marcas de tiempo Unix y fechas de calendario con precisión de milisegundos. Consulta UTC, hora local y otras representaciones al instante.",
      "steps": [
        "**Elija una dirección** Seleccione Timestamp a Fecha o Fecha a Timestamp. Comience con el ejemplo de inglés incorporado si es necesario.",
        "**Introduzca un valor** Introduzca Unix segundos o milisegundos, o elija una fecha y hora exacta. La entrada del calendario puede usar UTC o la zona horaria local de su navegador.",
        "**Revisar los resultados** Ver Unix segundos, milisegundos, ISO 8601, UTC y hora local. El modo avanzado también admite la entrada ISO con un offset explícito y adicional IANA de la zona horaria.",
        "**Copiar un valor** Copiar cualquier resultado individualmente, o utilizar ahora y muestra de carga para poblar la entrada."
      ],
      "limitations": [
        "Puedes elegir segundos o milisegundos Unix. Los segundos admiten hasta tres decimales. Los milisegundos deben ser números enteros. La unidad no se deduce de la cantidad de dígitos.",
        "Admite fechas del calendario gregoriano en los años 0001–9999 y horas con precisión de milisegundos. En el modo avanzado, el valor ISO debe incluir Z o un desfase explícito ±HH:MM.",
        "Puedes introducir la fecha en UTC o en la zona horaria del navegador. El modo avanzado permite ver una zona horaria IANA adicional válida, pero no introducir fechas locales en cualquier zona IANA.",
        "Admite marcas de tiempo negativas dentro del intervalo de JavaScript Date de ±8.640.000.000.000.000 milisegundos. Algunas marcas válidas quedan fuera del intervalo introducible en un calendario de cuatro dígitos.",
        "No admite segundos intercalares. Se rechazan las horas locales que no existen por el cambio de horario. Si una hora local se repite, indica un desfase ISO explícito. Las reglas históricas y futuras dependen de los datos de zonas horarias del navegador.",
        "Todos los formatos describen el mismo instante. La zona de visualización afecta a cómo se muestra la hora, y la zona de entrada determina cómo se interpreta la fecha. El procesamiento se realiza en tu navegador, sin subidas ni almacenamiento permanente."
      ],
      "faq": [
        {
          "question": "¿Cuál es la diferencia entre Unix segundos y milisegundos?",
          "answer": "Unix segundos cuentan los segundos transcurridos desde enero 1, 1970 en 00:00:00 UTC. Unix milisegundos cuentan milésimas de segundo desde el mismo instante. La herramienta requiere una unidad explícita en lugar de adivinar desde la longitud del valor."
        },
        {
          "question": "¿La conversión de temporizador conserva milisegundos?",
          "answer": "Sí, dentro de la gama soportada. La herramienta representa instantáneas en milisegundos enteros y acepta hasta tres lugares decimales para Unix segundos. Por ejemplo, 1704067200. 123 segundos equivale a 1704067200123 milisegundos."
        },
        {
          "question": "¿Cuál es la diferencia entre UTC, hora local y IANA zonas horarias?",
          "answer": "UTC es una referencia común para el mantenimiento de tiempo. El tiempo local utiliza la zona horaria configurada de su navegador, mientras que IANA zonas como Asia/Shanghai y América/New_York proporcionan reglas regionales nombradas. Cambiar la zona de visualización de un resultado no cambia el instante subyacente; la zona seleccionada para la entrada del calendario afecta cómo se interpreta esa fecha."
        },
        {
          "question": "¿Por qué se rechazan algunas fechas o veces locales?",
          "answer": "Las transiciones de ahorro de luz solar pueden hacer un tiempo inexistente local o causar el mismo tiempo de reloj que se produce dos veces. La herramienta rechaza estos casos en lugar de elegir silenciosamente un timetamp potencialmente incorrecto. Use Modo avanzado con un valor ISO 8601 que contiene un offset explícito para resolver la ambigüedad."
        }
      ]
    },
    "pt-BR": {
      "title": "Converter timestamp Unix em data e hora | Tool4Furry",
      "description": "Converta timestamps Unix em datas e vice-versa. Use segundos, milissegundos, ISO 8601, UTC, hora local e fusos, com cópia em um clique.",
      "h1": "Conversor de timestamp",
      "intro": "Converta timestamps Unix e datas com precisão de milissegundos. Confira na hora o horário UTC, o horário local e outras representações.",
      "steps": [
        "**Escolha uma direcção** Selecione Timestamp to Date ou Date to Timestamp. Comece com o exemplo inglês incorporado, se necessário.",
        "**Informe um valor.** Digite segundos ou milissegundos Unix, ou escolha uma data e um horário preciso. Na entrada por calendário, você pode usar UTC ou o fuso horário local do navegador.",
        "**Revisão dos resultados** Veja segundos Unix, milissegundos, ISO 8601, UTC e hora local. O modo avançado também suporta entrada ISO com um offset explícito e exibição adicional da zona horária IANA.",
        "**Copiar um valor** Copie qualquer resultado individualmente, ou use a amostra Agora e Carregar para preencher a entrada."
      ],
      "limitations": [
        "Suporta segundos e milissegundos Unix explicitamente selecionados. segundos permitem até três lugares decimais, enquanto milissegundos devem ser números inteiros. unidades nunca são deduzidas do número de dígitos.",
        "Aceita datas do calendário gregoriano com ano de quatro dígitos (0001–9999) e horários com precisão de milissegundos. A entrada ISO avançada exige Z ou um deslocamento explícito no formato ±HH:MM.",
        "A entrada de calendário pode usar UTC ou o fuso horário local do navegador. O modo avançado pode exibir um fuso horário válido adicional da IANA, mas não aceita datas locais arbitrárias da IANA como entrada.",
        "Os timestamps negativos são suportados dentro da faixa de ±8.640.000.000.000.000 milissegundos do JavaScript Date. Alguns timestamps representáveis não podem ser inseridos através dos controles de calendário de quatro dígitos.",
        "Segundos de salto não são suportados. Horários locais inexistentes causados por transições de poupança de luz solar são rejeitados, enquanto tempos repetidos ambíguos exigem um offset explícito ISO. Regras históricas e futuras de zonas dependem dos dados do fuso horário do navegador.",
        "Todos os formatos de saída representam o mesmo instante. O fuso de exibição altera apenas o horário apresentado. Para datas de calendário, o fuso selecionado determina como a entrada é interpretada. O processamento ocorre no navegador, sem envio a servidores nem armazenamento persistente."
      ],
      "faq": [
        {
          "question": "Qual é a diferença entre segundos Unix e milissegundos?",
          "answer": "Segundos Unix contam o tempo decorrido desde 1º de janeiro de 1970 às 00:00:00 UTC. Milissegundos Unix contam os milésimos de segundo desde o mesmo instante. Você precisa indicar a unidade, pois a ferramenta não a deduz pelo comprimento do valor."
        },
        {
          "question": "A conversão de timestamp preserva milissegundos?",
          "answer": "Sim, dentro do intervalo aceito. A ferramenta representa instantes com milissegundos inteiros e aceita até três casas decimais para segundos Unix. Por exemplo, 1704067200.123 segundos correspondem a 1704067200123 milissegundos."
        },
        {
          "question": "Qual é a diferença entre as zonas horárias UTC, local e IANA?",
          "answer": "UTC é uma referência comum para cronometragem. O tempo local usa o fuso horário configurado do seu navegador, enquanto as zonas IANA como Ásia / Xangai e América / Nova York fornecem regras regionais nomeadas. Alterar a zona de exibição de um resultado não muda o instante subjacente; a zona selecionada para entrada de calendário afeta a forma como essa data é interpretada."
        },
        {
          "question": "Por que algumas datas ou horas locais são rejeitadas?",
          "answer": "As transições de luz do dia podem tornar um horário local inexistente ou causar que o mesmo horário ocorra duas vezes. A ferramenta rejeita esses casos em vez de escolher silenciosamente um timestamp potencialmente incorreto. Use o modo Avançado com um valor ISO 8601 contendo um offset explícito para resolver a ambigüidade."
        }
      ]
    },
    "de": {
      "title": "Unix-Zeitstempel umrechnen – Sekunden, Millisekunden und Datum | Tool4Furry",
      "description": "Wandle Unix-Zeitstempel und Kalenderdaten ineinander um. Mit Sekunden, Millisekunden, ISO 8601, UTC, Ortszeit, Zeitzonen und Kopierfunktion.",
      "h1": "Zeitstempel umrechnen",
      "intro": "Wandle Unix-Zeitstempel und Kalenderdaten millisekundengenau ineinander um. UTC, Ortszeit und weitere Darstellungen erscheinen sofort.",
      "steps": [
        "**Richtung auswählen** Wähle „Zeitstempel in Datum“ oder „Datum in Zeitstempel“. Bei Bedarf hilft das integrierte englische Beispiel.",
        "**Wert eingeben** Gib Unix-Sekunden, Unix-Millisekunden oder ein Datum mit genauer Uhrzeit ein. Die Datumseingabe kann in UTC oder in der Browserzeitzone erfolgen.",
        "**Ergebnisse prüfen** Sieh Unix-Sekunden, Millisekunden, ISO 8601, UTC und Ortszeit. Erweitert kannst du ISO-Werte mit eindeutigem Versatz eingeben und eine zusätzliche IANA-Zeitzone anzeigen.",
        "**Wert kopieren** Kopiere einzelne Ergebnisse oder fülle die Eingabe über „Jetzt“ oder „Beispiel laden“."
      ],
      "limitations": [
        "Wähle ausdrücklich zwischen Unix-Sekunden und Unix-Millisekunden. Sekunden erlauben bis zu drei Nachkommastellen. Millisekunden müssen ganzzahlig sein. Die Einheit wird nicht aus der Ziffernzahl abgeleitet.",
        "Unterstützt gregorianische Kalenderjahre von 0001–9999 mit millisekundengenauer Uhrzeit. Für ISO-Eingaben im erweiterten Modus sind Z oder ein eindeutiger Versatz ±HH:MM erforderlich.",
        "Das Eingabedatum verwendet UTC oder die Browserzeitzone. Der erweiterte Modus zeigt eine zusätzliche gültige IANA-Zeitzone an. Lokale Datumseingaben für beliebige IANA-Zeitzonen werden nicht unterstützt.",
        "Negative Zeitstempel werden innerhalb des Bereichs von JavaScript Date unterstützt, also bis ±8.640.000.000.000.000 Millisekunden. Manche darstellbaren Werte lassen sich nicht über die Datumsauswahl mit vierstelliger Jahreszahl eingeben.",
        "Schaltsekunden werden nicht unterstützt. Durch Zeitumstellung übersprungene Ortszeiten werden abgelehnt. Doppelte Ortszeiten erfordern einen eindeutigen ISO-Versatz. Vergangene und künftige Regeln hängen von den Zeitzonendaten des Browsers ab.",
        "Alle Ergebnisse beschreiben denselben Zeitpunkt. Die Anzeigezeitzone verändert die Darstellung. Die Zeitzone der Eingabe bestimmt, wie das eingegebene Datum interpretiert wird. Die Verarbeitung bleibt ohne Upload oder dauerhafte Speicherung im Browser."
      ],
      "faq": [
        {
          "question": "Was ist der Unterschied zwischen Unix-Sekunden und Unix-Millisekunden?",
          "answer": "Unix-Sekunden zählen Sekunden seit dem 1. Januar 1970 um 00:00:00 UTC. Unix-Millisekunden zählen Tausendstel einer Sekunde ab demselben Zeitpunkt. Wähle die Einheit ausdrücklich aus."
        },
        {
          "question": "Bleiben Millisekunden bei der Umrechnung erhalten?",
          "answer": "Ja, innerhalb des unterstützten Bereichs. Zeitpunkte werden intern in ganzen Millisekunden dargestellt. Unix-Sekunden dürfen bis zu drei Nachkommastellen enthalten. Beispielsweise entsprechen 1704067200.123 Sekunden genau 1704067200123 Millisekunden."
        },
        {
          "question": "Worin unterscheiden sich UTC, Ortszeit und IANA-Zeitzonen?",
          "answer": "UTC ist eine gemeinsame Zeitreferenz. Die Ortszeit verwendet die im Browser eingestellte Zeitzone. IANA-Zonen wie Asia/Shanghai und America/New_York bilden regionale Regeln ab. Die Anzeigezeitzone verändert den Zeitpunkt nicht. Die Eingabezone bestimmt die Interpretation des Datums."
        },
        {
          "question": "Warum werden manche Ortszeiten abgelehnt?",
          "answer": "Bei einer Zeitumstellung kann eine Uhrzeit übersprungen werden oder doppelt auftreten. Das Tool wählt in solchen Fällen keinen möglicherweise falschen Zeitpunkt. Verwende im erweiterten Modus einen ISO-8601-Wert mit eindeutigem Versatz."
        }
      ]
    },
    "fr": {
      "title": "Convertir des horodatages Unix en dates, secondes ou millisecondes | Tool4Furry",
      "description": "Convertissez des horodatages Unix et des dates. Choisissez l’unité ou le fuseau horaire et comparez les représentations de la même date.",
      "h1": "Convertisseur d’horodatages",
      "intro": "Convertissez des horodatages Unix et des dates calendaires avec une précision à la milliseconde. Affichez l’heure UTC, l’heure locale et d’autres représentations.",
      "steps": [
        "**Choisissez une direction** Sélectionnez horodatages to Date ou Date to horodatages. Commencez par l’exemple anglais intégré si nécessaire.",
        "**Entrez une valeur** Entrez des secondes Unix ou des millisecondes, ou choisissez une date et une heure précises. L’entrée du calendrier peut utiliser l’UTC ou le fuseau horaire local de votre navigateur.",
        "**Examiner les résultats** Voir Unix secondes, millisecondes, ISO 8601, UTC et heure locale. Le mode avancé prend également en charge l’entrée ISO avec un décalage explicite et un affichage supplémentaire des fuseaux horaires IANA.",
        "**Copier une valeur** Copiez chaque résultat individuellement, ou utilisez l’échantillon Now et Load pour remplir l’entrée."
      ],
      "limitations": [
        "Prend en charge des secondes Unix et des millisecondes spécifiquement sélectionnées. Les secondes permettent jusqu’à trois décimales, tandis que les millisecondes doivent être des nombres entiers. Les unités ne sont jamais déduites du nombre de chiffres.",
        "Prend en charge la date du calendrier structuré et l’entrée de temps de précision en millisecondes pour les années grégoriennes à quatre chiffres 0001–9999. L’entrée ISO avancée nécessite Z ou un décalage explicite ±HH:MM.",
        "L’entrée du calendrier peut utiliser l’UTC ou le fuseau horaire local du navigateur. Le mode avancé peut afficher un fuseau horaire IANA valide supplémentaire mais n’accepte pas les dates locales arbitraires de la zone IANA comme entrée.",
        "Les horodatages négatifs sont pris en charge dans la plage de JavaScript Date de ±8 640 000 000 000 000 millisecondes. Certains horodatages représentatifs ne peuvent pas être saisis à travers les contrôles de calendrier à quatre chiffres.",
        "Les sauts de seconde ne sont pas pris en charge. Les temps locaux inexistants causés par les transitions d’économie de jour sont rejetés, tandis que les temps répétés ambiguës nécessitent un décalage ISO explicite. Les règles historiques et futures de la zone dépendent des données de la zone horaire du navigateur.",
        "Tous les formats de sortie décrivent le même instant. Les zones d’affichage affectent le temps lisible par l’homme, tandis que la zone sélectionnée pour l’entrée du calendrier détermine son interprétation. Le traitement reste dans votre navigateur sans envoi à un serveur ni stockage permanent."
      ],
      "faq": [
        {
          "question": "Quelle est la différence entre les secondes Unix et les millisecondes ?",
          "answer": "Le nombre de secondes Unix est passé depuis le 1er janvier 1970 à 00:00:00 UTC. Les millisecondes Unix comptent les millièmes d’une seconde à partir du même instant. L’outil nécessite une unité explicite au lieu de deviner à partir de la longueur de la valeur."
        },
        {
          "question": "La conversion du horodatages conserve-t-elle des millisecondes ?",
          "answer": "Oui, dans la plage de support. L’outil représente les instants en millisecondes entières et accepte jusqu’à trois décimales pour les secondes Unix. Par exemple, 1704067200.123 secondes équivaut à 1704067200123 millisecondes."
        },
        {
          "question": "Quelle est la différence entre UTC, heure locale et fuseaux horaires de l’IANA ?",
          "answer": "L’UTC est une référence commune pour l’observation du temps. L’heure locale utilise le fuseau horaire configuré de votre navigateur, tandis que les zones IANA telles que l’Asie/Shanghai et l’Amérique/New_York fournissent des règles régionales nommées. La modification de la zone d’affichage d’un résultat ne modifie pas l’instant sous-jacent ; la zone sélectionnée pour l’entrée du calendrier affecte la façon dont cette date est interprétée."
        },
        {
          "question": "Pourquoi certaines dates ou heures locales sont- elles rejetées ?",
          "answer": "Les transitions d’économie de jour peuvent rendre l’heure locale inexistante ou provoquer la même horloge à deux reprises. L’outil rejette ces cas plutôt que de choisir silencieusement un horodatages potentiellement incorrect. Utilisez le mode Avancé avec une valeur ISO 8601 contenant un décalage explicite pour résoudre l’ambiguïté."
        }
      ]
    }
  },
  "url-base64": {
    "zh-Hant": {
      "title": "線上 URL 與 Base64 編解碼工具 - UTF-8 文字轉換 | Tool4Furry",
      "description": "線上進行 URL 編碼、解碼和 Base64 文字轉換。支援 UTF-8、完整 URL、表單引數、Base64URL、Padding 設定及即時預覽，可複製或下載 TXT，全部在瀏覽器本機完成。",
      "h1": "URL 與 Base64 編解碼",
      "intro": "選擇 URL 或 Base64，再選擇編碼或解碼。輸入文字即可即時檢視結果，也可以一鍵反向交換。",
      "steps": [
        "**選擇編解碼：** 切換 URL 或 Base64，並選擇編碼或解碼方向。預設使用 URL 元件編碼。",
        "**輸入文字：** 在左側編輯器輸入或貼上文字，也可以載入內建英文示例。右側自動顯示轉換結果。",
        "**調整規則：** 進階模式可以選擇完整 URL、表單引數、Base64URL，以及 Base64 編碼時的補齊方式。",
        "**複製與下載：** 複製目前完整結果、下載 UTF-8 TXT，或交換輸入和結果並反轉轉換方向。"
      ],
      "limitations": [
        "支援 URL 元件編碼與解碼。進階模式還可按完整 URI 規則處理 URL 文字，或按表單編碼規則處理單個欄位值。完整 URL 模式不提供 URL 解析、校驗或自動修復。",
        "支援 UTF-8 文字的標準 Base64 與 Base64URL 編解碼。進階模式可控制編碼輸出的 = 補齊，解碼支援合法的補齊或省略補齊輸入。",
        "Base64 解碼會檢查字母表、Padding、尾部補位位元與 UTF-8 有效性。處理範圍限於文字。",
        "URL 表單引數模式使用 + 表示空格，並將字面加號編碼為 %2B。其他 URL 模式遵循各自的原生 URI 編解碼語義。",
        "已移除舊的 50 萬字元硬限制。較大輸入使用本機 Worker 處理，實際可處理規模仍取決於裝置資源、瀏覽器字串能力和處理時間。",
        "URL 編碼與 Base64 都不是加密，不能用於保護秘密資訊。輸入、轉換、複製和 TXT 產生均在瀏覽器本機完成，不上傳或持久儲存文字。"
      ],
      "faq": [
        {
          "question": "URL 編碼和 Base64 有什麼區別？",
          "answer": "URL 編碼主要用於在 URI 中安全表達文字，例如將空格、中文或特殊字元轉換為百分號編碼。Base64 則把 UTF-8 位元組表示為一組可列印字元，常用於資料傳輸。兩者都不是加密。"
        },
        {
          "question": "URL 元件、完整 URL 和表單引數有什麼區別？",
          "answer": "URL 元件模式適合單個引數值，會編碼 &、? 等分隔符。完整 URL 模式遵循 URI 編解碼規則，保留相應的結構分隔符。表單引數模式用於單個表單欄位值，以 + 表示空格。"
        },
        {
          "question": "Base64URL 是什麼？可以省略等號嗎？",
          "answer": "Base64URL 使用 - 和 _ 代替標準 Base64 的 + 和 /，更適合在 URL 中使用。工具支援編碼時選擇是否保留 = 補齊，也能解碼合法的補齊或省略補齊文字。"
        },
        {
          "question": "輸入的文字會上傳到伺服器嗎？",
          "answer": "不會。Tool4Furry 在目前瀏覽器中處理 URL 與 Base64 文字，轉換結果可以直接複製或下載。本站不會接收或持久儲存這些文字。"
        }
      ]
    },
    "ja": {
      "title": "URL と Base64 のエンコード・デコード - UTF-8 対応 | Tool4Furry",
      "description": "URL の文字列や UTF-8 の Base64 をブラウザーでエンコード・デコードします。URL 構成要素、フォーム値、Base64URL、パディング設定、TXT 保存に対応します。",
      "h1": "URL・Base64 エンコード／デコード",
      "intro": "URL または Base64 を選び、エンコード・デコードの結果を入力しながら確認します。結果を入力欄に戻して逆の処理を試すこともできます。",
      "steps": [
        "**コーデックを選ぶ** URL または Base64 と [エンコード] または [デコード] 方向を選択します。 URL コンポーネントのエンコーディングはデフォルトです。",
        "**テキストを入力** テキストをエディタに入力または貼り付けたり、組み込みの英語サンプルを読み込みます。結果は自動的に更新されます。",
        "**オプションを調整する** 高度なモードは、フル URL とフォーム値処理 Base64URL およびオプションの Base64 出力パディングをサポートしています。",
        "**コピーまたはダウンロード** 結果をコピーし、UTF-8 TXT ファイルをダウンロードするか、出力を入力にスワップし、方向を逆転させます。"
      ],
      "limitations": [
        "URL コンポーネントのエンコーディングとデコードをサポートしています。アドバンストモードは、個々のフォームの値の完全な URI 処理とエンコーディングとデコードを提供します。完全な URL を解析、検証、または自動修復しません。",
        "標準的なBase64およびUTF-8のテキストのためのBase64URLを支えて下さい。デコードが正しくパッドを入れられたか、または有効なパッドを入れられた入力を受け入れている間高度モード制御の出力パディング。",
        "Base64 のデコードは、選択したアルファベット、パディング、末尾ビットと UTF-8 テキストを検証します。任意のバイナリファイル変換はサポートされていません。",
        "フォーム・バリュー・エンコーディングは、文字と記号のスペースと%2B に + を使用します。その他の URL モードは、対応するネイティブの URI ルールに従います。",
        "以前の固定500,000 -characterの制限が削除されました。 大入力はローカルワーカーで実行できますが、実用的な容量はブラウザとデバイスリソースと実行時間に依存します。",
        "URL のエンコーディングと Base64 は暗号化しません。 アップロードや永続ストレージなしで、ブラウザで処理、コピー、および TXT 生成がローカルで行われます。"
      ],
      "faq": [
        {
          "question": "URL エンコードと Base64 はどう違いますか？",
          "answer": "URL エンコードは特定の文字をエスケープして、URI の一部として使える形にします。Base64 は転送や保存のためにバイトを印字可能な文字で表します。どちらも暗号化の機能はありません。"
        },
        {
          "question": "どのURLエンコーディングモードを使用する必要がありますか?",
          "answer": "URL コンポーネントを 1 つのパラメーター値に使用します。URL は URI エンコーディング規則に従い、適切な構造の区切り文字を保存します。Form Value は、フォームエンコーディング慣行 (+ を含む) を使用します。"
        },
        {
          "question": "Base64URL とは何ですか？",
          "answer": "Base64 の + と / を - と _ に置き換え、URL で使いやすくした形式です。末尾の = によるパディングを付けるかどうかを選んでエンコードでき、どちらの形式も正しければデコードできます。"
        },
        {
          "question": "テキストはアップロードされますか?",
          "answer": "いいえ。 URL と Base64 処理は、ブラウザでローカルに行われます。 Tool4Furry テキストを受信したり、永続的に保存しません。 結果を直接コピーまたはダウンロードできます。"
        }
      ]
    },
    "ko": {
      "title": "온라인 URL 인코더 및 Base64 변환기 | Tool4Furry",
      "description": "URL 구성 요소와 폼 값, UTF-8 Base64 및 Base64URL을 인코딩하거나 디코딩합니다. 패딩을 선택하고 결과를 바로 확인해 TXT로 저장하세요.",
      "h1": "URL 및 Base64",
      "intro": "URL 또는 Base64를 선택한 뒤 인코딩하거나 디코딩하세요. 입력과 동시에 결과를 확인하고 필요하면 결과를 입력으로 옮길 수 있습니다.",
      "steps": [
        "**변환 방식 선택:** URL 또는 Base64와 인코딩 또는 디코딩을 선택하세요. 기본값은 URL 구성 요소 인코딩입니다.",
        "**텍스트 입력:** 편집기에 입력하거나 붙여 넣으세요. 영어 예제를 불러올 수도 있고 결과는 자동으로 갱신됩니다.",
        "**옵션 조정:** 고급 모드에서 전체 URL, 폼 값, Base64URL과 출력 패딩을 선택할 수 있습니다.",
        "**복사 또는 다운로드:** 결과를 복사하거나 UTF-8 TXT로 저장하세요. 출력과 입력을 바꿔 반대 방향으로 변환할 수도 있습니다."
      ],
      "limitations": [
        "URL 구성 요소를 인코딩하고 디코딩할 수 있습니다. 고급 모드에서는 전체 URI나 개별 폼 값도 처리할 수 있습니다. 전체 URL의 구조를 분석하거나 검증하거나 자동으로 고치지는 않습니다.",
        "표준 Base64 및 UTF-8 텍스트에 대한 Base64URL를 지원합니다. 고급 모드 제어 출력 패딩, 디코딩은 올바르게 패딩 또는 검증되지 않은 입력을 허용합니다.",
        "Base64를 디코딩할 때는 선택한 문자 집합, 패딩, 마지막 비트와 UTF-8 텍스트의 유효성을 검사합니다. 임의의 바이너리 파일은 변환할 수 없습니다.",
        "Form-value 인코딩 사용 + 공간 및 %2B 리터럴 플러스 표지판. 다른 URL 모드는 해당 네이티브 URI 규칙을 따릅니다.",
        "이전 고정 500,000 -문자 제한이 제거되었습니다. 큰 입력은 로컬 노동자에서 실행할 수 있지만 실용적인 용량은 브라우저 및 장치 리소스 및 실행 시간에 따라 달라집니다.",
        "URL 인코딩 및 Base64는 암호화를 제공하지 않습니다. 처리, 복사 및 TXT 생성은 업로드 또는 영구 저장없이 브라우저에서 로컬로 발생합니다."
      ],
      "faq": [
        {
          "question": "URL 인코딩과 Base64는 어떻게 다른가요?",
          "answer": "URL 인코딩은 특정 문자를 escaping하여 URI 구성 요소에 적합한 텍스트를 만듭니다. Base64는 전송 또는 저장을위한 인쇄 가능한 문자로 바이트를 나타냅니다. Neither는 암호화를 제공합니다."
        },
        {
          "question": "어떤 URL 인코딩 모드를 사용해야 하나요?",
          "answer": "단일 매개 변수 값의 URL 구성 요소를 사용하십시오. 전체 URL은 URI 인코딩 규칙을 따르고 적절한 구조적 디제너를 보존합니다. Form Value는 + for space를 포함한 형식 인코딩 컨벤션을 사용합니다."
        },
        {
          "question": "Base64URL은 무엇이며 패딩을 생략할 수 있나요?",
          "answer": "Base64URL는 + 및 / with - 및 _ URL 친화적 인 텍스트에 대한. 이 도구는 = 패딩없이 또는 코드 할 수 있으며 유효 입력을 하나의 형태로 디코딩 할 수 있습니다."
        },
        {
          "question": "텍스트가 서버로 업로드되나요?",
          "answer": "아니요. URL 및 Base64 처리는 브라우저에서 이루어집니다. Tool4Furry는 텍스트를 받거나 영구 저장하지 않습니다. 결과는 바로 복사하거나 다운로드할 수 있습니다."
        }
      ]
    },
    "es": {
      "title": "Codificador URL y Base64 en línea – Codificar y decodificar en línea | Tool4Furry",
      "description": "Codifica y decodifica texto al instante. Copia o descarga el resultado.",
      "h1": "Codificador URL y Base64",
      "intro": "Elija URL o Base64, seleccione Encode o Decode, y vea el resultado como escriba. Rellene el resultado de nuevo en la entrada cuando necesite.",
      "steps": [
        "**Elija un codec** Seleccione URL o Base64 y la dirección codificar o decodificar. La codificación del componente URL es el predeterminado.",
        "**Escriba texto** Escribe o pega el texto en el editor, o carga la muestra de inglés incorporada. El resultado se actualiza automáticamente.",
        "**Ajuste de las opciones** El modo avanzado admite el manejo completo de URL y valor de forma, Base64URL y el relleno opcional Base64.",
        "**Copiar o descargar** Copia el resultado, descarga un archivo TXT UTF-8 o intercambia la salida en la entrada y revierte la dirección."
      ],
      "limitations": [
        "Soporta codificación y decodificación de componentes URL. El modo avanzado también ofrece manejo completo de URI y codificación y decodificación de valores individuales de forma. No analiza, valida o repara automáticamente URLs completas.",
        "Soporta estándar Base64 y Base64URL para UTF-8 texto. Controles avanzados de modo de relleno de salida, mientras que la decodificación acepta la entrada acolchada correctamente o válida sin empadronado.",
        "Base64 decodificación valida el alfabeto seleccionado, relleno, bits de seguimiento y UTF-8 texto. No se admite la conversión de archivo binario arbitrario.",
        "Usos de codificación de valor de forma + para espacios y%2B para signos literales más. Otros modos de URL siguen sus reglas URI nativas correspondientes.",
        "Se ha eliminado el límite fijo anterior 500,000 -caracter limit. Grandes entradas pueden funcionar en un trabajador local, pero la capacidad práctica depende de los recursos del navegador y del dispositivo y del tiempo de ejecución.",
        "La codificación URL y Base64 no proporcionan cifrado. Procesamiento, copia y generación TXT ocurre localmente en su navegador sin cargas ni almacenamiento persistente."
      ],
      "faq": [
        {
          "question": "¿Qué diferencia hay entre la codificación URL y Base64?",
          "answer": "La codificación URL escapa determinados caracteres para poder usarlos en componentes de una URI. Base64 representa los bytes con caracteres imprimibles para transportarlos o almacenarlos. Ninguna de las dos opciones cifra los datos."
        },
        {
          "question": "¿Qué modo de codificación URL debo usar?",
          "answer": "Utilizar el componente URL para un solo valor de parámetro. URL completa sigue las reglas de codificación URI y preserva los delimitadores estructurales apropiados. Form Value utiliza la convención de codificación de formularios, incluyendo + para espacios."
        },
        {
          "question": "¿Qué es Base64URL, y puedo omitir el relleno?",
          "answer": "Base64URL reemplaza + y / por - y _ para texto URL amigable. La herramienta puede codificar con o sin seguimiento = relleno y decodificar entrada válida en cualquiera de los formularios."
        },
        {
          "question": "¿Mi texto está subido?",
          "answer": "No. URL y Base64 procesamiento se realiza localmente en su navegador. Tool4Furry no recibe o almacena constantemente su texto. Puede copiar o descargar el resultado directamente."
        }
      ]
    },
    "pt-BR": {
      "title": "Codificar e decodificar URL e Base64 online | Tool4Furry",
      "description": "Codifique ou decodifique URLs e texto UTF-8 em Base64 no navegador. Use componentes, valores de formulários, Base64URL e download em TXT.",
      "h1": "URL e Base64",
      "intro": "Escolha URL ou Base64, selecione Codificar ou Decodificar e veja o resultado enquanto digita. Se quiser, use o resultado como nova entrada.",
      "steps": [
        "**Escolha um codec** Selecione URL ou Base64 e a direção Encode ou Decode. A codificação do componente URL é o padrão.",
        "**Insira texto** Digite ou coje texto no editor, ou carregue a amostra de inglês incorporada. O resultado é atualizado automaticamente.",
        "**Ajustar opções** O modo avançado suporta o tratamento completo de URL e valor de formulário, Base64URL e padagem de saída base64 opcional.",
        "**Copiar ou baixar** Copie o resultado, baixe um arquivo UTF-8 TXT, ou troque a saída para a entrada e inverte a direção."
      ],
      "limitations": [
        "Suporta codificação e decodificação de componentes de URL. O modo avançado também oferece manejo completo de URI e codificação e decodificação de valores de formulários individuais. Não analisa, valida ou repara automaticamente URLs completas.",
        "Suporta o padrão Base64 e Base64URL para texto UTF-8. O modo avançado controla o padding de saída, enquanto a decodificação aceita entrada padada corretamente ou válida sem pad.",
        "A decodificação Base64 verifica o alfabeto selecionado, o preenchimento (padding), os bits finais e a validade do texto UTF-8. A ferramenta não converte arquivos binários arbitrários.",
        "A codificação de valor de forma usa + para espaços e %2B para sinais mais literais. Outros modos de URL seguem suas regras nativas correspondentes de URI.",
        "O limite anterior fixo de 500.000 caracteres foi removido. Grandes entradas podem ser executadas em um Worker local, mas a capacidade prática depende dos recursos do navegador e do dispositivo e do tempo de execução.",
        "A codificação de URL e o Base64 não fornecem criptografia. Processamento, cópia e geração de TXT ocorrem localmente no seu navegador sem uploads ou armazenamento persistente."
      ],
      "faq": [
        {
          "question": "Qual é a diferença entre codificação de URL e Base64?",
          "answer": "A codificação de URL torna o texto adequado para uso em componentes URI escapando a certos caracteres. Base64 representa bytes como caracteres impressíveis para transporte ou armazenamento. Nenhum fornece criptografia."
        },
        {
          "question": "Que modo de codificação de URL devo usar?",
          "answer": "Use Componente de URL para um único valor de parâmetro. Full URL segue regras de codificação URI e preserva delimitadores estruturais apropriados. Form Value usa a convenção de codificação de formulário, incluindo + para espaços."
        },
        {
          "question": "O que é o Base64URL, e posso omitir o enchimento?",
          "answer": "Base64URL substitui + e / com - e _ para texto amigável com URLs. A ferramenta pode codificar com ou sem trailing = padding e decodificar entrada válida em qualquer forma."
        },
        {
          "question": "A minha mensagem foi carregada?",
          "answer": "Não. O processamento de URL e Base64 ocorre localmente no seu navegador. Tool4Furry não recebe ou armazena persistentemente o seu texto. Você pode copiar ou baixar o resultado diretamente."
        }
      ]
    },
    "de": {
      "title": "URL und Base64 online kodieren und dekodieren | Tool4Furry",
      "description": "Kodiere und dekodiere URL-Text und UTF-8-Base64 im Browser. Mit URL-Komponenten, Formularwerten, Base64URL, Padding, Live-Vorschau und TXT-Download.",
      "h1": "URL und Base64",
      "intro": "Wähle URL oder Base64 und lege fest, ob du kodieren oder dekodieren möchtest. Das Ergebnis erscheint beim Tippen und lässt sich wieder als Eingabe übernehmen.",
      "steps": [
        "**Kodierung auswählen** Wähle URL oder Base64 und „Kodieren“ oder „Dekodieren“. Standardmäßig werden URL-Komponenten kodiert.",
        "**Text eingeben** Tippe oder füge Text ein oder lade das englische Beispiel. Das Ergebnis wird automatisch aktualisiert.",
        "**Optionen einstellen** Im erweiterten Modus stehen vollständige URLs, Formularwerte, Base64URL und optionales Base64-Padding zur Verfügung.",
        "**Kopieren oder herunterladen** Kopiere das Ergebnis, speichere es als UTF-8-TXT-Datei oder übernimm es als Eingabe und kehre die Richtung um."
      ],
      "limitations": [
        "Kodiert und dekodiert URL-Komponenten. Der erweiterte Modus verarbeitet vollständige URIs und einzelne Formularwerte. Vollständige URLs werden weder strukturell zerlegt noch geprüft oder automatisch korrigiert.",
        "Unterstützt Standard-Base64 und Base64URL für UTF-8-Text. Der erweiterte Modus steuert das Padding in der Ausgabe. Beim Dekodieren sind gültige Eingaben mit oder ohne Padding möglich.",
        "Die Base64-Dekodierung prüft Alphabet, Padding, die letzten Bits und UTF-8. Beliebige Binärdateien werden nicht konvertiert.",
        "Bei Formularwerten wird ein Leerzeichen zu + und ein Pluszeichen zu %2B. Für die übrigen URL-Modi gelten die jeweiligen URI-Regeln.",
        "Die frühere Grenze von 500.000 Zeichen gilt nicht mehr. Lange Eingaben können in einem lokalen Worker verarbeitet werden. Kapazität und Dauer hängen von Browser und Gerät ab.",
        "URL-Kodierung und Base64 bieten keine Verschlüsselung. Konvertieren, Kopieren und TXT-Erstellung finden ohne Upload oder dauerhafte Speicherung im Browser statt."
      ],
      "faq": [
        {
          "question": "Wann brauche ich URL-Kodierung, wann Base64?",
          "answer": "URL-Kodierung maskiert Zeichen für den Einsatz in URI-Komponenten. Base64 stellt Bytes als druckbare Zeichen für Transport oder Speicherung dar. Beide Verfahren sind unverschlüsselt."
        },
        {
          "question": "Welchen URL-Modus wähle ich?",
          "answer": "Verwende „URL-Komponente“ für einen einzelnen Parameterwert. „Vollständige URL“ folgt den URI-Regeln und erhält die erforderlichen Strukturtrennzeichen. „Formularwert“ verwendet Formularkodierung mit + für Leerzeichen."
        },
        {
          "question": "Was ist Base64URL und kann ich Padding weglassen?",
          "answer": "Base64URL verwendet für URLs geeignete Zeichen und ersetzt + und / durch - und _. Die Ausgabe ist mit oder ohne abschließende = möglich. Beide gültigen Formen lassen sich dekodieren."
        },
        {
          "question": "Wird mein Text hochgeladen?",
          "answer": "Nein. Die Verarbeitung läuft lokal im Browser. Tool4Furry erhält den Text nicht und speichert ihn nicht dauerhaft. Du kannst das Ergebnis direkt kopieren oder herunterladen."
        }
      ]
    },
    "fr": {
      "title": "Encoder et décoder des URL et du Base64 en ligne | Tool4Furry",
      "description": "Encodez ou décodez du texte et des fichiers avec les modes URL et Base64 pris en charge. Le traitement se fait dans le navigateur.",
      "h1": "Encodage URL et Base64",
      "intro": "Choisissez URL ou Base64, puis Encoder ou Décoder. Le résultat s’affiche à mesure que vous saisissez du texte et peut être renvoyé dans le champ d’entrée.",
      "steps": [
        "**Choisissez un codec** Sélectionnez l’URL ou Base64 et la direction Encode ou Décode. Le codage du composant URL est par défaut.",
        "**Entrez du texte** Tapez ou collez du texte dans l’éditeur, ou chargez l’échantillon anglais intégré. Le résultat est mis à jour automatiquement.",
        "**Ajuster les options** Le mode avancé prend en charge le traitement complet de l’URL et de la valeur du formulaire, l’URL Base64 et le rembourrage optionnel de sortie Base64.",
        "**Copier ou télécharger** Copiez le résultat, téléchargez un fichier TXT UTF-8, ou changez la sortie dans l’entrée et inversez la direction."
      ],
      "limitations": [
        "Prend en charge le codage et le décodage des composants URL. Le mode avancé offre également la manipulation complète des URI et le codage et le décodage des valeurs de formulaire individuelles. Il n’analyse pas, ne valide pas ou ne répare pas automatiquement les URL complètes.",
        "Les formats Base64 standard et Base64URL sont pris en charge pour le texte UTF-8. En mode avancé, vous pouvez régler le remplissage à l’encodage. Le décodage accepte une entrée valide avec ou sans remplissage.",
        "Le décodeur Base64 valide l’alphabet sélectionné, le rembourrage, les bits trailing et le texte UTF-8. La conversion arbitraire de fichiers binaires n’est pas prise en charge.",
        "L’encodage des valeurs de forme utilise + pour les espaces et %2B pour les signes plus littéraux. D’autres modes d’URL suivent leurs règles d’URI natives correspondantes.",
        "La limite de 500 000 caractères précédente a été supprimée. De grandes entrées peuvent être exécutées dans un Worker local, mais la capacité pratique dépend des ressources du navigateur et des appareils et du temps d’exécution.",
        "Le codage URL et Base64 ne fournissent pas de cryptage. Le traitement, la copie et la génération de TXT se produisent localement dans votre navigateur sans envoi à un serveur ni stockage permanent."
      ],
      "faq": [
        {
          "question": "Quelle est la différence entre le codage d’URL et Base64 ?",
          "answer": "Le codage URL rend le texte adapté à l’utilisation dans les composants URI en évitant certains caractères. Base64 représente les octets comme caractères imprimables pour le transport ou le stockage. Aucun ne fournit de cryptage."
        },
        {
          "question": "Quel mode de codage d’URL dois-je utiliser ?",
          "answer": "Utilisez la composante URL pour une seule valeur de paramètre. L’URL complète suit les règles de codage URI et conserve les délimiteurs structurels appropriés. Form Value utilise la convention de codage de formulaire, y compris + pour les espaces."
        },
        {
          "question": "Qu’est-ce que Base64URL, et puis-je omettre le rembourrage ?",
          "answer": "Base64URL remplace + et / avec - et _ pour le texte convivial à l’URL. L’outil peut encoder avec ou sans trailing = rembourrage et décoder une entrée valide sous l’une ou l’autre forme."
        },
        {
          "question": "Mon texte est-il envoyé à un serveur ?",
          "answer": "Le traitement de l’URL et de la Base64 a lieu localement dans votre navigateur. Tool4Furry ne reçoit pas ou ne stocke pas constamment votre texte. Vous pouvez copier ou télécharger le résultat directement."
        }
      ]
    }
  },
  "uuid-generator": {
    "zh-Hant": {
      "title": "線上 UUID 產生器 - UUIDv4、UUIDv7 批次產生與解析 | Tool4Furry",
      "description": "免費線上產生 UUID，支援 UUIDv4、UUIDv7 快速產生、多版本批次產生、名稱空間、格式轉換、有效性驗證與時間戳記解析，可匯出 TXT、JSON、CSV 和 SQL。",
      "h1": "UUID 產生器",
      "intro": "快速產生專案開發、資料庫主鍵和測試資料所需的 UUID。使用快速模式即可產生並複製隨機 UUID 或時間型 UUID，也可以透過進階模式批次產生、轉換格式、驗證已有 UUID 並解析內嵌時間戳記。",
      "steps": [
        "**選擇產生模式：** 快速模式提供 UUIDv4 和 UUIDv7，進階模式支援更多版本與自訂設定。",
        "**產生 UUID：** 選擇產生數量，或者為確定性 UUID 設定名稱空間及名稱。",
        "**調整輸出格式：** 根據使用場景選擇標準格式、無連字元格式、GUID、URN 或 Base64 等表示方式。",
        "**複製、下載或驗證：** 複製產生結果，下載批次檔案，也可以在驗證與解析功能中檢查已有 UUID。"
      ],
      "limitations": [
        "支援產生 UUIDv1、v3、v4、v5、v6、v7，以及 Nil 和 Max 特殊值。UUIDv2 和 UUIDv8 不提供產生能力。",
        "普通批次產生、批次名稱產生及批次驗證均支援最多 10,000 條記錄。批次 UTF-8 輸入與文字檔案各限制為 2 MiB，單個名稱最多為 4 KiB。",
        "UUIDv3 和 UUIDv5 根據名稱空間與名稱確定性產生，支援 DNS、URL、OID、X.500 及自訂名稱空間。相同版本、名稱空間與名稱會產生相同 UUID。",
        "支援標準格式、大寫、無連字元、GUID、URN、Base64 和 Base64URL。產生結果支援 TXT、JSON、CSV 和 SQL 字串列表匯出。",
        "UUIDv1、v6 和 v7 支援內嵌時間戳記解析。UUIDv7 的順序保證限於目前工具例項，不保證跨裝置、分頁或重新載入後的全域性嚴格遞增順序。",
        "UUID 產生、驗證及轉換均在瀏覽器內完成。隨機產生使用安全隨機數，但 UUID 不代表身份認證憑證，結構有效也不代表該識別符號真實存在或全域性無重複。"
      ],
      "faq": [
        {
          "question": "UUIDv4 和 UUIDv7 有什麼區別？",
          "answer": "UUIDv4 主要由隨機資料構成，適用於大多數通用識別符號場景。UUIDv7 包含 Unix 毫秒時間戳記，具有按時間排序的特性，適用於資料庫主鍵、事件記錄和其他需要時間順序的場景。"
        },
        {
          "question": "可以一次產生多個 UUID 嗎？",
          "answer": "可以。快速模式提供 1、5、10 和 50 條快捷選項，進階模式支援自訂數量，最多一次產生 10,000 條，並可複製全部結果或下載檔案。"
        },
        {
          "question": "如何判斷一個 UUID 是否有效？",
          "answer": "在進階模式中開啟驗證與解析功能，輸入已有 UUID。工具會檢查編碼、長度、版本及變體，並顯示可用的時間戳記資訊。批次驗證還可以檢查輸入中的重複 UUID。"
        },
        {
          "question": "可以從 UUID 中獲得建立時間嗎？",
          "answer": "UUIDv1、v6 和 v7 包含可解析的時間欄位，工具可以顯示對應的 UTC、本機時間及原始時間戳記。UUIDv4 不包含建立時間，內嵌時間也不能作為實際建立時間的獨立證明。"
        }
      ],
      "headings": {
        "limitations": "功能與限制"
      }
    },
    "ja": {
      "title": "オンライン UUID 生成ツール - UUIDv4・UUIDv7 の一括生成と解析 | Tool4Furry",
      "description": "UUIDv4、UUIDv7 などを生成します。一括生成、名前空間、表記形式の変換、検証、タイムスタンプ解析に対応し、TXT、JSON、CSV、SQL で出力できます。",
      "h1": "UUID 生成",
      "intro": "開発、データベースのキー、テストデータに使う UUID を生成します。クイックモードでランダムまたは時刻ベースの UUID をすぐコピーできます。詳細モードでは一括生成、形式変換、検証、埋め込みタイムスタンプの確認ができます。",
      "headings": {
        "limitations": "対応機能と制限"
      },
      "steps": [
        "**世代モードを選択** Quick モードは UUIDv4 および UUIDv7 を提供しますが、Advanced モードは付加的な版および注文の設定を提供します。",
        "**UUID の生成** 生成数を選択するか、名前空間と名前を決定的な UUID に設定します。",
        "**出力フォーマットをカスタマイズする** 標準、コンパクト、GUID、URN、ベース64、またはその他のサポートされている表現を選択します。",
        "**コピー、ダウンロード、検証** 生成された UUID をコピーし、バッチファイルをダウンロードしたり、検証とデコードを使用して既存の識別子を調べたりします。"
      ],
      "limitations": [
        "UUIDv1、v3、v4、v5、v6、v7 に加え、特殊値 Nil と Max を生成できます。UUIDv2 と UUIDv8 の生成には対応していません。",
        "一括生成、名前からの一括生成、一括検証はいずれも最大 10,000 件です。UTF-8 で一括入力する内容と読み込むテキストファイルはそれぞれ 2 MiB、個々の名前は 4 KiB までです。",
        "UUIDv3 と UUIDv5 は名前空間と名前から決定的に生成します。DNS、URL、OID、X.500、および独自の名前空間を指定できます。バージョン、名前空間、名前が同じ場合は同じ UUID になります。",
        "標準、大文字、ハイフンなし、GUID、URN、Base64、Base64URL の表記に対応します。生成した UUID は TXT、JSON、CSV、SQL の文字列リストで出力できます。",
        "UUIDv1、v6、v7 に埋め込まれたタイムスタンプを読み取れます。UUIDv7 の順序が保証されるのは現在のツール内でのみです。端末やタブをまたいだ順序や、再読み込みをまたいだ順序は保証されません。",
        "生成、検証、変換はブラウザー内で行います。安全な乱数を使用しますが、UUID は認証情報ではありません。構造上有効であることは、対象の実在や世界全体での一意性を証明するものではありません。"
      ],
      "faq": [
        {
          "question": "UUIDv4 と UUIDv7 の違いは何ですか？",
          "answer": "UUIDv4 は主に乱数から作られ、汎用的な識別子に向いています。UUIDv7 は Unix 時刻をミリ秒単位で含むため、時刻順に並べる識別子やデータベースのキー、イベントの記録に使えます。"
        },
        {
          "question": "複数の UUID を一度に生成できますか？",
          "answer": "クイックモードでは 1、5、10、50 件をすぐに生成できます。詳細モードでは最大 10,000 件まで件数を設定し、結果全体をコピーまたはダウンロードできます。"
        },
        {
          "question": "UUID が有効かどうか確認するには？",
          "answer": "詳細モードの検証・解析画面に既存の UUID を入力してください。エンコード、長さ、バージョン、バリアントを確認し、取得できる場合はタイムスタンプも表示します。一括検証は入力内の重複も検出します。"
        },
        {
          "question": "UUID から作成時刻を取り出せますか？",
          "answer": "UUIDv1、v6、v7 から時刻フィールドを読み取れます。UTC、ローカル時刻、生のタイムスタンプを確認できます。UUIDv4 は作成時刻を含まず、埋め込み時刻だけでは識別子が実際に作成された時点を証明できません。"
        }
      ]
    },
    "ko": {
      "title": "온라인 UUID 생성기 · v4, v7, 일괄 생성 | Tool4Furry",
      "description": "UUIDv4, UUIDv7 등 여러 버전을 생성합니다. 일괄 생성, 네임스페이스, 형식 변환, 검증, 타임스탬프 확인 및 TXT, JSON, CSV, SQL 내보내기를 지원합니다.",
      "h1": "UUID 생성기",
      "intro": "개발이나 데이터베이스 키, 테스트 데이터에 사용할 UUID를 만드세요. 빠른 모드에서 무작위 또는 시간 기반 UUID를 생성해 복사하거나 고급 모드에서 일괄 생성, 형식 변환, 검증과 내장 타임스탬프 확인을 할 수 있습니다.",
      "headings": {
        "limitations": "지원된 특징 & 한계"
      },
      "steps": [
        "**생성 모드 선택:** 빠른 모드는 UUIDv4와 UUIDv7을 제공합니다. 고급 모드에는 추가 버전과 설정이 있습니다.",
        "**UUID 생성:** 생성할 개수를 정하거나 결정적 UUID에 사용할 네임스페이스와 이름을 입력하세요.",
        "**출력 형식 지정:** 표준 형식, 축약형, GUID, URN, Base64 등 원하는 표기법을 고르세요.",
        "**복사, 다운로드 또는 검증:** UUID를 복사하거나 일괄 파일을 내려받으세요. 기존 식별자를 검증하거나 해석할 수도 있습니다."
      ],
      "limitations": [
        "UUIDv1, v3, v4, v5, v6, v7과 특수값 Nil 및 Max를 생성할 수 있습니다. UUIDv2와 UUIDv8 생성은 지원하지 않습니다.",
        "일괄 생성, 이름 기반 일괄 생성, 일괄 검증은 각각 최대 10,000건까지 지원합니다. 일괄 UTF-8 입력과 텍스트 파일은 각각 2 MiB, 이름 하나는 최대 4 KiB입니다.",
        "UUIDv3 및 UUIDv5는 네임스페이스와 이름에서 세분화됩니다. DNS, URL, OID, X. 500 및 사용자 정의 네임스페이스가 지원됩니다. 식별형 버전, 네임스페이스 및 이름은 동일한 UUID를 생성합니다.",
        "표준, 대문자, 압축 표기, GUID, URN, Base64, Base64URL 형식을 지원합니다. 생성한 UUID는 TXT, JSON, CSV 또는 SQL 문자열 목록으로 내보낼 수 있습니다.",
        "UUIDv1, v6, v7에 포함된 타임스탬프를 읽을 수 있습니다. UUIDv7 순서 보장은 현재 도구 인스턴스 내에서만 적용되며 기기 간, 탭 간 또는 새로 고침 후에는 적용되지 않습니다.",
        "생성, 검증, 변환은 브라우저에서 합니다. 안전한 난수 생성기를 사용하더라도 UUID를 인증 자격 증명으로 쓸 수는 없습니다. 형식이 올바른 것만으로는 실제 존재 여부나 전역 고유성을 입증하지 못합니다."
      ],
      "faq": [
        {
          "question": "UUIDv4와 UUIDv7의 차이는 무엇인가요?",
          "answer": "UUIDv4는 주로 난수를 사용하며 범용 식별자에 적합합니다. UUIDv7은 Unix 밀리초 타임스탬프를 포함해 시간 순서가 필요한 식별자, 데이터베이스 키 또는 이벤트 기록에 적합합니다."
        },
        {
          "question": "UUID를 한 번에 여러 개 생성할 수 있나요?",
          "answer": "예. 빠른 모드는 1, 5, 10 또는 50 UUIDs에 대한 단축키를 제공합니다. 고급 모드는 최대 10,000 레코드의 사용자 정의 배치 크기를 지원하며 전체 결과를 복사하거나 다운로드 할 수 있습니다."
        },
        {
          "question": "UUID가 올바른지 어떻게 확인하나요?",
          "answer": "고급 모드에서 유효성 및 검사를 열고 기존 UUID 을 입력합니다. 이 도구는 인코딩, 길이, 버전 및 변형을 확인하고 사용할 때 타임스탬프 정보를 표시합니다. 일괄 검증도 입력 내의 중복 식별자를 감지합니다."
        },
        {
          "question": "UUID에서 생성 시각을 추출할 수 있나요?",
          "answer": "UUIDv1, v6, v7에는 읽을 수 있는 시간 필드가 있습니다. UTC, 현지 시간, 원시 타임스탬프로 표시할 수 있습니다. UUIDv4에는 생성 시간이 없으며 삽입된 시간값만으로 식별자가 생성된 시점을 입증할 수는 없습니다."
        }
      ]
    },
    "es": {
      "title": "Generador de UUID en línea – Generar y validar UUID v4 y v7 | Tool4Furry",
      "description": "Genera, convierte y valida identificadores UUID.",
      "h1": "Generador de UUID",
      "intro": "Genera UUID para desarrollo, claves de bases de datos o datos de prueba. En modo rápido puedes copiar UUID aleatorios o basados en el tiempo. En modo avanzado puedes generarlos por lotes, cambiar de formato, validarlos e inspeccionar la marca de tiempo.",
      "headings": {
        "limitations": "Compatibilidad y límites"
      },
      "steps": [
        "**Elija un modo de generación** Modo rápido proporciona UUIDv4 y UUIDv7, mientras que el modo Advanced ofrece versiones adicionales y ajustes personalizados.",
        "**Generar UUIDs** Seleccione una generación contar o configurar un espacio de nombres y nombre para UUIDs deterministas.",
        "**Personalizar el formato de salida** Elija las representaciones estándar, compactas, GUID, URN, Base64 u otras representaciones soportadas.",
        "**Copiar, descargar o validar** Copiar UUIDs generados, descargar archivos por lotes o inspeccionar identificadores existentes utilizando validación y decodificación."
      ],
      "limitations": [
        "Genera UUIDv1, v3, v4, v5, v6 y v7, además de los valores especiales Nil y Max. No genera UUIDv2 ni UUIDv8.",
        "La generación por lotes, la generación por nombres y la validación admiten hasta 10.000 registros cada una. La entrada UTF-8 por lotes y los archivos de texto importados tienen un límite de 2 MiB por separado y 4 KiB por nombre.",
        "UUIDv3 y UUIDv5 se generan de forma determinista a partir del espacio de nombres y el nombre. Admite espacios de nombres DNS, URL, OID, X.500 y personalizados. La misma versión, espacio de nombres y nombre producen el mismo UUID.",
        "Admite representaciones estándar, en mayúsculas, compactas, GUID, URN, Base64 y Base64URL. Exporta los UUID como TXT, JSON, CSV o listas de cadenas SQL.",
        "Puedes leer las marcas de tiempo de UUIDv1, v6 y v7. La garantía de orden de UUIDv7 se limita a la instancia actual y no se aplica entre dispositivos, pestañas ni recargas.",
        "La generación, validación y conversión se realizan en tu navegador. La generación aleatoria usa una fuente segura. Los UUID no son credenciales de autenticación. La validez estructural no implica existencia ni unicidad global."
      ],
      "faq": [
        {
          "question": "¿Cuál es la diferencia entre UUIDv4 y UUIDv7?",
          "answer": "UUIDv4 se basa principalmente en datos aleatorios y es adecuado para identificadores de uso general. UUIDv7 incluye un Unix millisecond timestamp, lo que lo hace adecuado para identificadores ordenados por tiempo, claves de bases de datos y registros de eventos."
        },
        {
          "question": "¿Puedo generar varios UUIDs a la vez?",
          "answer": "Sí. Modo rápido proporciona atajos para 1, 5, 10 o 50 UUIDs. El modo avanzado admite tamaños de lotes personalizados de hasta 10,000 registros, con opciones para copiar o descargar el resultado completo."
        },
        {
          "question": "¿Cómo puedo comprobar si un UUID es válido?",
          "answer": "Validato abierto &amp; Inspección en modo avanzado e introduce una existente UUID. La herramienta comprueba su codificación, longitud, versión y variante, y muestra información de horarios cuando está disponible. La validación del lote también detecta identificadores duplicados dentro de la entrada."
        },
        {
          "question": "¿Puedo extraer un tiempo de creación de un UUID?",
          "answer": "UUIDv1, v6 y v7 contienen campos de tiempo decodificables. La herramienta puede mostrar UTC, hora local y valores de cronogramas brutos. UUIDv4 no contiene un timetamp de creación, y un timetamp incrustado no es prueba independiente de cuándo se creó un identificador."
        }
      ]
    },
    "pt-BR": {
      "title": "Gerador de UUID online em lote para UUIDv4 e UUIDv7 | Tool4Furry",
      "description": "Gere UUIDv4, UUIDv7 e outras versões online. Gere em lote, use namespaces, converta formatos, valide, leia timestamps e exporte TXT, JSON, CSV ou SQL.",
      "h1": "Gerador de UUID",
      "intro": "Gere UUIDs para desenvolvimento, chaves de banco de dados e dados de teste. Use o modo rápido para gerar UUIDs aleatórios ou baseados em tempo. No modo avançado, gere em lote, converta formatos, valide e inspecione timestamps.",
      "headings": {
        "limitations": "Recursos e limitações"
      },
      "steps": [
        "**Escolha um modo de geração** O modo rápido fornece UUIDv4 e UUIDv7, enquanto o modo avançado oferece versões adicionais e configurações personalizadas.",
        "**Gerar UUIDs** Selecione uma contagem de geração ou configure um espaço de nomes e nome para UUIDs deterministas.",
        "**Personalizar o formato de saída** Escolha as representações padrão, compacta, GUID, URN, Base64 ou outras suportadas.",
        "**Copiar, baixar ou validar** Copiar os UUIDs gerados, baixar arquivos de lote ou inspecionar identificadores existentes usando validação e decodificação."
      ],
      "limitations": [
        "Gera UUID nas versões v1, v3, v4, v5, v6 e v7, além dos valores especiais Nil e Max. A geração das versões v2 e v8 não é compatível.",
        "A geração em massa, a geração por nome em lote e a validação em lote aceitam até 10.000 registros cada. O texto UTF-8 colado ou importado pode ter até 2 MiB, com limite de 4 KiB por nome.",
        "UUIDv3 e UUIDv5 são gerados deterministicamente a partir de namespaces e nomes. DNS, URL, OID, X.500 e namespaces personalizados são suportados. versões idênticas, namespaces e nomes produzem UUIDs idênticos.",
        "Suporta representações padrão, mayúsculas, compact, GUID, URN, Base64 e Base64URL. UUIDs gerados podem ser exportados como listas de strings TXT, JSON, CSV ou SQL.",
        "É possível decodificar os dados de tempo incorporados nos UUID v1, v6 e v7. A ordem dos UUID v7 é garantida apenas na instância atual da ferramenta. Ela pode variar entre dispositivos, abas ou após recarregar a página.",
        "A geração, a validação e a conversão ocorrem no navegador. A geração aleatória usa uma fonte criptograficamente segura, mas UUIDs não funcionam como credenciais de autenticação. A validade da estrutura não comprova a existência nem a exclusividade global de um identificador."
      ],
      "faq": [
        {
          "question": "Qual é a diferença entre a UUIDv4 e a UUIDv7?",
          "answer": "UUIDv4 é baseado principalmente em dados aleatórios e é adequado para identificadores de finalidade geral. UUIDv7 inclui um timestamp Unix de milissegundos, tornando-o adequado para identificadores ordenados em tempo, chaves de banco de dados e registros de eventos."
        },
        {
          "question": "Posso gerar vários UUIDs ao mesmo tempo?",
          "answer": "Sim. O modo rápido fornece atalhos para 1, 5, 10 ou 50 UUIDs. O modo avançado suporta tamanhos personalizados de lotes de até 10.000 registros, com opções para copiar ou baixar o resultado completo."
        },
        {
          "question": "Como posso verificar se um UUID é válido?",
          "answer": "Abra Validar e inspecionar no modo Avançado e informe um UUID existente. A ferramenta confere a codificação, o comprimento, a versão e a variante e mostra informações temporais quando disponíveis. A validação em lote também detecta identificadores duplicados na entrada."
        },
        {
          "question": "Posso extrair um tempo de criação de um UUID?",
          "answer": "UUIDv1, v6 e v7 contêm campos de tempo decodificáveis. A ferramenta pode exibir valores de UTC, tempo local e timestamp bruto. UUIDv4 não contém um timestamp de criação, e um timestamp embutido não é uma prova independente de quando um identificador foi criado."
        }
      ]
    },
    "de": {
      "title": "UUID online generieren – UUIDv4, UUIDv7 und Stapelgenerierung | Tool4Furry",
      "description": "Erzeuge UUIDv4, UUIDv7 und weitere Versionen einzeln oder in Serie. Wähle Namensräume, ändere das Format, prüfe UUIDs, lies Zeitstempel aus und exportiere TXT, JSON, CSV oder SQL.",
      "h1": "UUID-Generator",
      "intro": "Erzeuge UUIDs für Entwicklung, Datenbankschlüssel und Testdaten. Generiere und kopiere im Schnellmodus zufällige oder zeitbasierte UUIDs. Im erweiterten Modus kannst du Formate ändern, UUIDs prüfen, Zeitstempel auslesen und UUIDs in Serie erzeugen.",
      "headings": {
        "limitations": "Funktionen und Grenzen"
      },
      "steps": [
        "**Modus wählen** Im Schnellmodus gibt es UUIDv4 und UUIDv7. Der erweiterte Modus bietet weitere Versionen und Einstellungen.",
        "**UUIDs generieren** Wähle eine Anzahl oder lege Namensraum und Name für deterministische UUIDs fest.",
        "**Ausgabeformat wählen** Verwende Standard, kompakt, GUID, URN, Base64 oder eine andere unterstützte Darstellung.",
        "**Kopieren, herunterladen oder prüfen** Kopiere UUIDs, lade Stapelergebnisse herunter oder prüfe und dekodiere bestehende Kennungen."
      ],
      "limitations": [
        "Generiert UUIDv1, v3, v4, v5, v6 und v7 sowie die Sonderwerte Nil und Max. UUIDv2 und UUIDv8 werden nicht generiert.",
        "Stapelgenerierung, namensbasierte Stapel und Stapelprüfung unterstützen jeweils bis zu 10.000 Datensätze. UTF-8-Stapeleingaben und importierte Textdateien dürfen jeweils bis 2 MiB groß sein, Namen jeweils bis 4 KiB.",
        "UUIDv3 und UUIDv5 werden deterministisch aus Namensräumen und Namen erzeugt. Unterstützt DNS, URL, OID, X.500 und eigene Namensräume. Dieselbe Version mit identischem Namensraum und Namen ergibt dieselbe UUID.",
        "Unterstützt Standard, Großbuchstaben, kompakt, GUID, URN, Base64 und Base64URL. UUIDs lassen sich als TXT, JSON, CSV oder SQL-Zeichenfolgenliste exportieren.",
        "Eingebettete Zeitstempel lassen sich aus UUIDv1, v6 und v7 dekodieren. Die Sortierreihenfolge von UUIDv7 ist nur innerhalb der aktuellen Tool-Instanz garantiert. Sie erstreckt sich nicht auf Geräte, Tabs oder Neuladen.",
        "Generierung, Prüfung und Konvertierung bleiben im Browser. Zufallswerte stammen aus einer sicheren Zufallsquelle. UUIDs eignen sich nicht als Zugangsdaten. Die gültige Struktur belegt weder Existenz noch weltweite Eindeutigkeit."
      ],
      "faq": [
        {
          "question": "Was unterscheidet UUIDv4 und UUIDv7?",
          "answer": "UUIDv4 beruht vorwiegend auf Zufallsdaten und eignet sich als allgemeine Kennung. UUIDv7 enthält einen Unix-Zeitstempel in Millisekunden und eignet sich für zeitlich sortierte Kennungen, Datenbankschlüssel und Ereignisdaten."
        },
        {
          "question": "Kann ich mehrere UUIDs auf einmal erzeugen?",
          "answer": "Ja. Im Schnellmodus stehen 1, 5, 10 oder 50 UUIDs zur Wahl. Im erweiterten Modus kannst du bis zu 10.000 Datensätze generieren und das vollständige Ergebnis kopieren oder herunterladen."
        },
        {
          "question": "Wie prüfe ich die Gültigkeit einer UUID?",
          "answer": "Öffne im erweiterten Modus „Prüfen und untersuchen“ und gib eine UUID ein. Das Tool prüft Kodierung, Länge, Version und Variante und zeigt vorhandene Zeitfelder. Die Stapelprüfung erkennt auch doppelte Kennungen in der Eingabe."
        },
        {
          "question": "Kann ich die Erstellungszeit aus einer UUID auslesen?",
          "answer": "UUIDv1, v6 und v7 enthalten dekodierbare Zeitfelder. Die Werte lassen sich als UTC, Ortszeit oder Rohwert anzeigen. UUIDv4 enthält keinen Erstellungszeitstempel. Ein eingebetteter Wert beweist den tatsächlichen Erstellungszeitpunkt nicht."
        }
      ]
    },
    "fr": {
      "title": "Générer et valider des UUID v4, v7 et d’autres versions en ligne | Tool4Furry",
      "description": "Générez des UUID individuellement ou par lot. Validez des valeurs existantes, inspectez leur structure et convertissez leur représentation.",
      "h1": "Générateur d’UUID",
      "intro": "Générez des UUID pour vos projets logiciels, clés de base de données et données de test. Utilisez le mode rapide pour les UUID aléatoires ou temporels, ou le mode avancé pour la génération par lot, la conversion, la validation et l’analyse des horodatages intégrés.",
      "headings": {
        "limitations": "Fonctionnalités prises en charge et limites"
      },
      "steps": [
        "**Choisissez le mode génération** Le mode rapide fournit UUIDv4 et UUIDv7, tandis que le mode avancé offre des versions supplémentaires et des paramètres personnalisés.",
        "**Générer des UUID** Sélectionnez un compte de génération ou configurer un espace de noms et un nom pour les UUID déterministes.",
        "**Personnaliser le format de sortie** Choisissez les représentations standard, compacte, GUID, URN, Base64 ou autres représentations prises en charge.",
        "**Copier, télécharger ou valider** Copiez les UUID générés, téléchargez des fichiers de lot ou inspectez les identifiants existants en utilisant la validation et le décodage."
      ],
      "limitations": [
        "Prend en charge la génération UUIDv1, v3, v4, v5, v6 et v7, ainsi que les valeurs spéciales Nil et Max. Les générations UUIDv2 et UUIDv8 ne sont pas prises en charge.",
        "La génération en vrac, la génération de noms de lots et la validation de lots supportent jusqu’à 10 000 enregistrements chacun. Les entrées de lot UTF-8 et les fichiers de texte importés sont chacun limités à 2 MiB, avec une limite de 4 KiB par nom.",
        "UUIDv3 et UUIDv5 sont générés déterministiquement à partir d’espaces de noms et de noms. DNS, URL, OID, X.500 et espaces de noms personnalisés sont pris en charge. Des versions, des espaces de noms et des noms identiques produisent des UUID identiques.",
        "Formats pris en charge : standard, majuscules, compact, GUID, URN, Base64 et Base64URL. Vous pouvez exporter les UUID en TXT, JSON, CSV ou sous forme de liste de chaînes SQL.",
        "Les horodatages intégrés peuvent être décodés à partir de UUIDv1, v6 et v7. Les garanties de commande UUIDv7 sont limitées à l’instance actuelle de l’outil, et non à travers les appareils, les onglets du navigateur ou le chargement de la page.",
        "La génération, la validation et la conversion ont lieu localement dans votre navigateur. La génération aléatoire utilise la sécurité aléatoire, mais les UUID ne sont pas des identifiants d’authentification. La validité structurelle n’établit pas l’existence ou l’unicité globale."
      ],
      "faq": [
        {
          "question": "Quelle est la différence entre UUIDv4 et UUIDv7 ?",
          "answer": "UUIDv4 est principalement basé sur des données aléatoires et convient aux identifiants à usage général. UUIDv7 comprend un horodatages Unix de millisecondes, ce qui le rend approprié pour les identifiants ordonnés dans le temps, les clés de base de données et les enregistrements d’événements."
        },
        {
          "question": "Je peux générer plusieurs UUID à la fois ?",
          "answer": "- Oui, c’est vrai. Le mode rapide fournit des raccourcis pour 1, 5, 10 ou 50 UUID. Le mode avancé prend en charge des tailles de lots personnalisées allant jusqu’à 10 000 enregistrements, avec des options pour copier ou télécharger le résultat complet."
        },
        {
          "question": "Comment puis-je vérifier si un UUID est valide ?",
          "answer": "Ouvrez Valider et inspecter en mode avancé et entrez un UUID existant. L’outil vérifie son codage, sa longueur, sa version et sa variante, et affiche les informations sur les horodatages lorsqu’elles sont disponibles. La validation par lots détecte également des identifiants dupliqués dans l’entrée."
        },
        {
          "question": "Puis-je extraire un temps de création d’un UUID ?",
          "answer": "UUIDv1, v6 et v7 contiennent des champs de temps décodifiables. L’outil peut afficher les valeurs de l’UTC, de l’heure locale et du horodatages brut. UUIDv4 ne contient pas de horodatages de création et un horodatages intégré n’est pas une preuve indépendante de la création d’un identifiant."
        }
      ]
    }
  },
  "video-frame-extractor": {
    "zh-Hant": {
      "title": "線上影片影格擷取工具 - 擷取單張或批次製作一覽表 | Tool4Furry",
      "description": "從本機影片精確提取畫面，支援逐幀定位、間隔取樣、批次圖片匯出及影片影格縮圖一覽表。支援 PNG、JPEG、WebP 和 ZIP，最大輸入檔案 2 GiB。",
      "h1": "影片影格擷取",
      "intro": "透過視覺化影片工作區精確定位畫面，擷取單一影格或批次提取圖片，管理影片影格圖庫，並製作帶時間戳記的影片影格縮圖一覽表。",
      "steps": [
        "**匯入影片：** 選擇或拖入本機影片檔案，檢視影片畫面與媒體資訊。",
        "**選擇提取方式：** 精確定位目前幀，或設定時間範圍，按間隔、指定數量或逐幀提取圖片。",
        "**設定輸出：** 選擇圖片格式、解析度及品質，將提取結果新增至圖庫，或直接匯出 ZIP。",
        "**儲存畫面：** 單獨下載圖片、批次下載選取的幀，也可以產生影片影格縮圖一覽表。"
      ],
      "limitations": [
        "支援最大 2 GiB 的本機影片檔案，不設定固定 30 分鐘長度限制。實際支援的容器與編碼取決於瀏覽器及裝置的解碼能力。",
        "精確定位依據實際影片影格及呈現時間戳記，支援可變影格率影片。間隔及數量模式可能命中相同實際幀，重複取樣會合並。",
        "支援 PNG、JPEG、WebP 圖片輸出，預設保持原始顯示解析度。單一影格與縮圖一覽表最多 4000 萬像素，並受實際 Canvas 和裝置能力限制。",
        "幀圖庫最多保留 300 幀及 256 MiB 圖片資料。大型提取任務可使用僅匯出 ZIP 模式。",
        "ZIP 記憶體輸出預算為 256 MiB，更大的歸檔需要瀏覽器支援直接檔案寫入。經典 ZIP 最多支援 65,534 項且歸檔小於 4 GiB，不支援 ZIP64。",
        "影片讀取、解碼和圖片產生均在瀏覽器本機完成，不上傳或持久儲存原始影片。圖片使用 sRGB 輸出，不保證保留源影片的 HDR、色彩空間及原始位深。"
      ],
      "faq": [
        {
          "question": "可以從影片中提取每一幀嗎？",
          "answer": "可以。選擇逐幀模式並設定時間範圍，工具會依次提取範圍內的實際影片影格。數量較多時建議使用僅匯出 ZIP 模式。"
        },
        {
          "question": "支援 4K 和 8K 影片擷取畫面嗎？",
          "answer": "支援在瀏覽器能夠解碼相應影片且滿足輸出資源預算時，按原始顯示解析度提取圖片。實際能力取決於裝置及影片編碼。"
        },
        {
          "question": "為什麼指定提取數量與實際產生數量不同？",
          "answer": "多個取樣時間可能對應同一個實際影片影格，尤其是低影格率或可變影格率影片。工具會合並重復取樣，不人為產生不存在的新畫面。"
        },
        {
          "question": "什麼是影片影格縮圖一覽表？",
          "answer": "縮圖一覽表將多個影片影格按時間排列到一張圖片中，可設定列數、縮圖尺寸及時間戳記，適合素材篩選、動畫參考和影片內容整理。"
        }
      ]
    },
    "ja": {
      "title": "オンライン動画フレーム抽出 - スクリーンショットとサムネイル一覧 | Tool4Furry",
      "description": "動画からフレームを正確に切り出し、画像の保存、間隔指定による一括抽出、サムネイル一覧の作成ができます。最大 2 GiB の動画をローカルで処理し、PNG、JPEG、WebP、ZIP で出力します。",
      "h1": "動画フレーム抽出",
      "intro": "動画を見ながら目的のフレームを正確に探します。1 枚ずつ、または連続した画像を切り出し、抽出結果の整理やサムネイル一覧の作成ができます。",
      "steps": [
        "**ビデオをインポートする** ローカルビデオファイルを選択して、コンテンツとメディア情報を表示またはドロップします。",
        "**抽出モードの選択** 個々のフレームを割り当てるか、間隔、カウントベースまたはフレームバイフレーム抽出のための時間範囲を指定してください。",
        "**出力の設定** 画像形式、解像度、品質を選択します。 抽出されたフレームをギャラリーに追加するか、直接エクスポートZIP。",
        "**フレームを保存** 個々の画像をダウンロードし、選択したフレームをZIPアーカイブにパッケージ化するか、ビデオコンタクトシートを作成します。"
      ],
      "limitations": [
        "手元の動画を最大 2 GiB まで読み込めます。30 分などの固定の再生時間制限はありません。対応するコンテナーとコーデックは、ブラウザーと端末のデコード能力によって異なります。",
        "フレームの移動や抽出には実際の動画フレームと表示時刻を使います。可変フレームレートの動画にも対応し、同じフレームを複数回抽出した場合は 1 枚にまとめます。",
        "PNG、JPEG、WebP で出力でき、既定で動画の表示解像度を使います。個々の画像とサムネイル一覧には、Canvas と端末の制約に応じて 4,000 万画素の上限があります。",
        "フレームギャラリーには最大 300 フレーム、256 MiB の画像を保持できます。より大規模な抽出には ZIP のみのモードが使えます。",
        "メモリ上では 256 MiB まで ZIP を生成できます。大きい ZIP には、ブラウザーの直接書き込み機能が必要です。通常の ZIP は 65,534 項目、4 GiB 未満に制限されます。ZIP64 には対応していません。",
        "デコードと画像の生成はブラウザー内で行い、元の動画のアップロードや永続的な保存は行いません。画像は sRGB で出力し、HDR、元の色空間、ビット深度の保持は保証しません。"
      ],
      "faq": [
        {
          "question": "動画の全フレームを抽出できますか？",
          "answer": "全フレームモードで時間の範囲を指定すると、その範囲に実際に含まれる動画フレームを抽出します。抽出枚数が多い場合は、ZIP のみのモードをおすすめします。"
        },
        {
          "question": "4K や 8K の動画から抽出できますか？",
          "answer": "ブラウザーがその動画をデコードでき、出力がリソース上限に収まる場合は可能です。元の表示解像度に対応しますが、実際の上限は端末とコーデックによって異なります。"
        },
        {
          "question": "指定した枚数より少なく出力されるのはなぜですか？",
          "answer": "フレームレートが低い、または可変の場合、異なる抽出時刻が同じ動画フレームを指すことがあります。その場合は架空のフレームを作らず、重複分を 1 枚にまとめます。"
        },
        {
          "question": "サムネイル一覧とは何ですか？",
          "answer": "選んだフレームを 1 枚の画像に並べたものです。列数、サムネイルサイズ、タイムスタンプを調整でき、映像の確認や参考画像の整理に使えます。"
        }
      ]
    },
    "ko": {
      "title": "온라인 동영상 프레임 추출 및 캡처 모음 | Tool4Furry",
      "description": "최대 2 GiB의 동영상에서 원하는 프레임을 정확히 추출하거나 일정 간격으로 캡처해 모음 시트를 만듭니다. PNG, JPEG, WebP 또는 ZIP으로 내보내세요.",
      "h1": "동영상 프레임 추출기",
      "intro": "동영상의 원하는 프레임을 작업 공간에서 캡처하세요. 한 장이나 연속 이미지를 추출하고 결과를 정리해 캡처 모음 시트를 만들 수 있습니다.",
      "steps": [
        "**동영상 가져오기:** 파일을 선택하거나 끌어 놓아 내용과 미디어 정보를 확인하세요.",
        "**추출 방식 선택:** 한 프레임을 찾거나 시간 범위를 지정해 일정 간격, 개수 기준 또는 프레임 단위로 추출하세요.",
        "**출력 설정:** 이미지 형식, 해상도와 품질을 선택하세요. 추출된 프레임을 갤러리에 넣거나 바로 ZIP으로 저장할 수 있습니다.",
        "**프레임 저장:** 개별 이미지나 선택 프레임을 담은 ZIP을 다운로드하거나 캡처 모음 시트를 만드세요."
      ],
      "limitations": [
        "기기에 있는 동영상 파일을 최대 2 GiB까지 지원하며 재생 시간에 고정된 30분 제한은 없습니다. 지원하는 컨테이너와 코덱은 브라우저 및 기기의 디코딩 능력에 따라 달라집니다.",
        "정확한 내비게이션은 실제 비디오 프레임과 프레젠테이션 타임 스탬프를 사용하여 가변 프레임 속도 비디오를 포함합니다. 동일한 프레임의 반복 된 샘플은 병합됩니다.",
        "지원 PNG, JPEG 및 WebP 기본으로 원래 디스플레이 해상도를 사용하여 출력. 개별 이미지와 연락처 시트에는 40 - 메가 픽셀 예산이 있으며 캔버스 및 장치 기능에 따라 다릅니다.",
        "프레임 갤러리는 최대 300개 프레임, 이미지 데이터 256 MiB를 담을 수 있습니다. 더 큰 작업에는 ZIP 전용 모드를 사용할 수 있습니다.",
        "메모리에서 만드는 ZIP은 최대 256 MiB입니다. 더 큰 압축 파일은 직접 파일 쓰기를 지원하는 브라우저에서만 만들 수 있습니다. 일반 ZIP은 항목 최대 65,534개, 4 GiB 미만으로 제한되며 ZIP64는 지원하지 않습니다.",
        "동영상 디코딩과 이미지 생성은 브라우저에서 처리하며 원본을 업로드하거나 영구 저장하지 않습니다. 출력 이미지는 sRGB를 사용하며 HDR, 원본 색 공간, 비트 깊이 보존을 보장하지 않습니다."
      ],
      "faq": [
        {
          "question": "동영상의 모든 프레임을 추출할 수 있나요?",
          "answer": "예. 모든 프레임 모드를 선택하고 그 범위 내에서 실제 비디오 프레임을 추출 할 수있는 시간을 지정하십시오. ZIP - 유일한 모드는 큰 추출 작업을 권장합니다."
        },
        {
          "question": "4K나 8K 동영상에서도 프레임을 캡처할 수 있나요?",
          "answer": "예, 브라우저가 비디오를 디코딩 할 수 있고 출력은 리소스 예산에 맞습니다. 원래 디스플레이 해상도는 장치 및 코덱 기능에 따라 지원됩니다."
        },
        {
          "question": "요청한 것보다 적은 프레임이 추출되는 이유는 무엇인가요?",
          "answer": "다중 샘플링 타임스탬프는 낮은 또는 가변 프레임 속도와 같은 실제 비디오 프레임에 해당 할 수 있습니다. 중복 샘플은 인공 프레임을 생성하는 것보다 오히려 합병됩니다."
        },
        {
          "question": "동영상 콘택트 시트란 무엇인가요?",
          "answer": "접촉 장은 단 하나 이미지로 선정한 영상 구조를 배열합니다. Customizable 란, 엄밀한 크기 및 타임스탬프는 발기, 수집 참고 및 시각적인 내용을 위해 그것을 유용합니다."
        }
      ]
    },
    "es": {
      "title": "Extractor de fotogramas de vídeo en línea – Capturar y guardar imágenes de un vídeo | Tool4Furry",
      "description": "Captura, organiza y exporta fotogramas de tus vídeos.",
      "h1": "Extractor de fotogramas de vídeo",
      "intro": "Captura fotogramas de vídeo con precisión. Extrae imágenes sueltas o secuencias, organiza las capturas y crea láminas de fotogramas.",
      "steps": [
        "**Importar un vídeo** Elija o suelte un archivo de vídeo local para ver sus contenidos e información de los medios.",
        "**Elija un modo de extracción** Localice un marco individual o especifique un rango de tiempo para la extracción de intervalo, conteo o fotograma por marco.",
        "**Configurar la salida** Seleccione un formato de imagen, resolución y calidad. Añadir marcos extraídos a la galería o exportar directamente a ZIP.",
        "**Guarda tus marcos** Descargar imágenes individuales, empaquetar marcos seleccionados en un archivo ZIP o crear una hoja de contacto de vídeo."
      ],
      "limitations": [
        "Admite vídeos locales de hasta 2 GiB, sin límite fijo de 30 minutos. Los contenedores y códecs dependen de la capacidad de decodificación del navegador y el dispositivo.",
        "La navegación precisa usa fotogramas y marcas de tiempo reales, también en vídeos con tasa variable. Si un mismo fotograma coincide con varias muestras, se conserva una sola copia.",
        "Exporta a PNG, JPEG y WebP con la resolución de visualización original de forma predeterminada. Las imágenes individuales y las láminas admiten hasta 40 megapíxeles, sujeto a los límites de Canvas y del dispositivo.",
        "La galería admite hasta 300 fotogramas y 256 MiB de imágenes. Para extracciones mayores, puedes exportar solo en ZIP.",
        "La exportación ZIP en memoria admite hasta 256 MiB. Los archivos más grandes requieren escritura directa compatible con el navegador. El ZIP clásico admite hasta 65.534 entradas y debe ocupar menos de 4 GiB. No se admite ZIP64.",
        "El navegador decodifica el vídeo y genera las imágenes en local, sin subir ni guardar permanentemente el original. Las imágenes usan sRGB. No se garantiza conservar HDR, el espacio de color de origen ni la profundidad de bits original."
      ],
      "faq": [
        {
          "question": "¿Puedo extraer cada fotograma de un video?",
          "answer": "Sí. Seleccione cada modo de marco y especifique un rango de tiempo para extraer los marcos de vídeo reales dentro de ese rango. ZIP - solo modo se recomienda para grandes tareas de extracción."
        },
        {
          "question": "¿Puedo capturar marcos de vídeos 4K y 8K?",
          "answer": "Sí, cuando su navegador puede decodificar el vídeo y la salida se ajusta al presupuesto de recursos. La resolución original de la pantalla es compatible, sujeto a las capacidades de dispositivo y codec."
        },
        {
          "question": "¿Por qué hay menos marcos extraídos de lo solicitado?",
          "answer": "Múltiples marcas de muestreo pueden corresponder al mismo marco de vídeo real, especialmente con bajas o variables. Las muestras duplicadas se fusionan en lugar de generar marcos artificiales."
        },
        {
          "question": "¿Qué es una hoja de contacto de vídeo?",
          "answer": "Una hoja de contacto organiza marcos de vídeo seleccionados en una sola imagen. Las columnas personalizables, tamaños de miniaturas y horarios hacen que sea útil para revisar imágenes, recoger referencias y organizar contenido visual."
        }
      ]
    },
    "pt-BR": {
      "title": "Extrair quadros de vídeo online e criar folhas de contato | Tool4Furry",
      "description": "Capture quadros exatos, extraia imagens em intervalos ou crie folhas de contato. Exporte PNG, JPEG, WebP ou ZIP no navegador para vídeos de até 2 GiB.",
      "h1": "Extrair quadros de vídeo",
      "intro": "Capture quadros com precisão em uma área de trabalho visual. Extraia quadros individuais ou sequências, organize as capturas e crie folhas de contato.",
      "steps": [
        "**Importar um vídeo** Escolha ou solte um arquivo de vídeo local para ver o seu conteúdo e informações de mídia.",
        "**Escolha um modo de extracção** Localize um quadro individual ou especifique um intervalo de tempo para extração de intervalos, baseada em contagem ou quadro por quadro.",
        "**Configuração de saída** Selecione um formato de imagem, resolução e qualidade. Adicione quadros extraídos à galeria ou exporta diretamente para o ZIP.",
        "**Guarda os teus quadros.** Faça o download de imagens individuais, envie os quadros selecionados para um arquivo ZIP ou crie uma folha de contato de vídeo."
      ],
      "limitations": [
        "Suporta arquivos de vídeo locais de até 2 GiB sem um limite de duração fixo de 30 minutos. Containers e codecs suportados dependem das capacidades de decodificação do navegador e dispositivo.",
        "A navegação precisa usa os quadros reais e seus tempos de apresentação, inclusive em vídeos com taxa de quadros variável. As amostras repetidas do mesmo quadro são reunidas em um único resultado.",
        "A exportação usa a resolução de exibição original por padrão e oferece PNG, JPEG e WebP. Imagens individuais e folhas de contato têm limite de 40 megapixels, sujeito aos recursos do Canvas e do dispositivo.",
        "A galeria comporta até 300 quadros e 256 MiB de dados de imagem. Para extrações maiores, use o modo Somente ZIP.",
        "A exportação ZIP em memória tem limite de 256 MiB. Arquivos maiores exigem um navegador com suporte à gravação direta em arquivo. ZIP clássico permite até 65.534 itens e deve ter menos de 4 GiB. ZIP64 é incompatível.",
        "A decodificação de vídeo e a geração de imagens são executadas localmente sem carregar ou armazenar persistentemente o vídeo fonte. As imagens usam saída sRGB e não garantem a preservação de HDR, espaço de cores fonte ou profundidade de bits original."
      ],
      "faq": [
        {
          "question": "Posso extrair todas as imagens de um vídeo?",
          "answer": "Sim. Selecione o modo Todos os quadros e informe um intervalo para extrair os quadros reais do vídeo nesse período. Para extrações maiores, recomendamos o modo Somente ZIP."
        },
        {
          "question": "Posso capturar quadros de vídeos 4K e 8K?",
          "answer": "Sim, desde que o navegador consiga decodificar o vídeo e o resultado respeite os limites de recursos. A resolução de exibição original é aceita conforme os recursos do dispositivo e do codec."
        },
        {
          "question": "Por que são extraídos menos quadros do que o solicitado?",
          "answer": "Vários horários de amostragem podem apontar para o mesmo quadro, principalmente quando a taxa de quadros é baixa ou variável. A ferramenta reúne amostras repetidas sem gerar quadros artificiais."
        },
        {
          "question": "O que é uma folha de contato por vídeo?",
          "answer": "Uma folha de contato organiza quadros de vídeo selecionados em uma única imagem. Colunas personalizáveis, tamanhos de miniaturas e timestamps tornam útil para revisar imagens, coletar referências e organizar conteúdo visual."
        }
      ]
    },
    "de": {
      "title": "Einzelbilder aus Videos extrahieren – Screenshots und Kontaktbögen | Tool4Furry",
      "description": "Extrahiere gezielt Einzelbilder, in Intervallen oder als Kontaktbogen. Exportiere PNG, JPEG, WebP oder ZIP aus Videos bis 2 GiB direkt im Browser.",
      "h1": "Einzelbilder aus Videos",
      "intro": "Extrahiere Einzelbilder oder ganze Bildfolgen in einem visuellen Arbeitsbereich. Sortiere deine Aufnahmen und erstelle Kontaktbögen.",
      "steps": [
        "**Video importieren** Wähle eine lokale Videodatei oder ziehe sie in den Arbeitsbereich, um den Inhalt und die Mediendaten zu sehen.",
        "**Modus wählen** Suche ein Einzelbild oder lege für Intervall, Bildanzahl oder jedes Einzelbild einen Zeitbereich fest.",
        "**Ausgabe einstellen** Wähle Bildformat, Auflösung und Qualität. Lege die Bilder in der Galerie ab oder exportiere direkt als ZIP.",
        "**Einzelbilder speichern** Lade Bilder einzeln herunter, packe deine Auswahl in ein ZIP oder erstelle einen Kontaktbogen."
      ],
      "limitations": [
        "Unterstützt lokale Videos bis 2 GiB ohne feste Grenze von 30 Minuten. Container und Codecs hängen von den Dekodierfähigkeiten des Browsers und Geräts ab.",
        "Die präzise Navigation verwendet echte Videobilder und ihre Präsentationszeitstempel, auch bei variabler Bildrate. Doppelte Abtastungen desselben Bildes werden zusammengefasst.",
        "Exportiert PNG, JPEG und WebP. Standard ist die ursprüngliche Anzeigeauflösung. Für Einzelbilder und Kontaktbögen gelten jeweils bis zu 40 Megapixel, abhängig von Canvas und Gerät.",
        "Die Galerie fasst bis zu 300 Einzelbilder und 256 MiB Bilddaten. Für größere Aufgaben steht der reine ZIP-Export zur Verfügung.",
        "ZIP-Exporte im Arbeitsspeicher sind auf 256 MiB begrenzt. Größere Archive erfordern direktes Speichern im Browser. Klassisches ZIP unterstützt höchstens 65.534 Einträge und weniger als 4 GiB. ZIP64 wird nicht unterstützt.",
        "Videodekodierung und Bildausgabe laufen lokal ohne Upload oder dauerhafte Speicherung des Videos. Der Export verwendet sRGB. HDR, Quellfarbraum und ursprüngliche Bittiefe bleiben möglicherweise nicht erhalten."
      ],
      "faq": [
        {
          "question": "Kann ich jedes Einzelbild aus einem Video extrahieren?",
          "answer": "Ja. Wähle „Jedes Einzelbild“ und gib einen Zeitbereich an. Das Tool verwendet die echten Einzelbilder dieses Abschnitts. Bei großen Aufgaben bietet sich „Nur ZIP exportieren“ an."
        },
        {
          "question": "Kann ich Einzelbilder aus 4K- und 8K-Videos speichern?",
          "answer": "Ja, wenn der Browser das Video dekodieren kann und die Ausgabe die Ressourcenlimits einhält. Originale Anzeigeauflösung ist abhängig von Gerät und Codec möglich."
        },
        {
          "question": "Warum wurden weniger Bilder extrahiert als angefordert?",
          "answer": "Mehrere Abtastzeitpunkte können demselben Videobild entsprechen, besonders bei niedriger oder variabler Bildrate. Doppelte Abtastungen werden zusammengefasst. Es werden keine künstlichen Bilder erzeugt."
        },
        {
          "question": "Was ist ein Kontaktbogen?",
          "answer": "Ein Kontaktbogen ordnet ausgewählte Videobilder in einem einzigen Bild an. Spalten, Vorschaubildgrößen und Zeitstempel lassen sich für die Sichtung oder das Sammeln von Referenzen einstellen."
        }
      ]
    },
    "fr": {
      "title": "Extraire des images d’une vidéo et créer une planche-contact | Tool4Furry",
      "description": "Sélectionnez une image dans votre vidéo ou créez une planche-contact dans le navigateur. Prévisualisez et téléchargez les résultats.",
      "h1": "Extraction d’images vidéo",
      "intro": "Capturez des images vidéo précises dans un espace de travail visuel. Extrayez des images isolées ou des séquences, organisez vos captures et créez des planches-contact.",
      "steps": [
        "**Importer une vidéo** Choisissez ou laissez tomber un fichier vidéo local pour voir son contenu et les informations sur les médias.",
        "**Choisissez un mode d’extraction** Localiser un image individuel ou spécifier un intervalle de temps pour l’extraction par intervalle, par compte ou par image.",
        "**Configurer la sortie** Sélectionnez le format, la résolution et la qualité de l’image. Ajoutez des images extraits à la galerie ou exportez-les directement à ZIP.",
        "**Gardez vos images** Téléchargez des images individuelles, emballez des images sélectionnés dans une archive ZIP ou créez une planches-contact vidéo."
      ],
      "limitations": [
        "Prend en charge des fichiers vidéo locaux jusqu’à 2 GiB sans limite de durée fixe de 30 minutes. Les conteneurs et codecs pris en charge dépendent des capacités de décodage du navigateur et de l’appareil.",
        "La navigation précise utilise des images vidéo réelles et des horodatages de présentation, y compris des images à fréquence variable. Des échantillons répétés du même image sont fusionnés.",
        "Prend en charge la sortie PNG, JPEG et WebP, en utilisant la résolution d’affichage d’origine par défaut. Les images individuelles et les planches-contact ont un budget de 40 mégapixels, sous réserve des capacités de Canvas et de l’appareil.",
        "La galerie d’images peut contenir jusqu’à 300 images et 256 MiB de données d’image. Les grandes tâches d’extraction peuvent utiliser le mode ZIP uniquement.",
        "Les exportations dans la mémoire ZIP ont un budget de 256 MiB. Les archives plus grandes nécessitent un support de navigateur pour la rédaction directe de fichiers. Les archives classiques ZIP sont limitées à 65 534 entrées et à moins de 4 GiB. ZIP64 n’est pas pris en charge.",
        "Le décodeur vidéo et la génération d’images s’exécutent localement sans envoyer à un serveur ni conserver durablement la vidéo source. Les images utilisent une sortie sRGB et ne garantissent pas la préservation de la HDR, de l’espace de couleur source ou de la profondeur de bits d’origine."
      ],
      "faq": [
        {
          "question": "Je peux extraire chaque image d’une vidéo ?",
          "answer": "- Oui, c’est vrai. Sélectionnez le mode Chaque image et spécifiez une plage de temps pour extraire les images vidéo réelles dans cette plage. Le mode ZIP uniquement est recommandé pour les grandes tâches d’extraction."
        },
        {
          "question": "Puis-je capturer des images de vidéos 4K et 8K ?",
          "answer": "Oui, lorsque votre navigateur peut décoder la vidéo et que la sortie correspond au budget des ressources. La résolution d’affichage originale est prise en charge, sous réserve des capacités de l’appareil et du codec."
        },
        {
          "question": "Pourquoi moins de images sont extraits que ce qui est demandé ?",
          "answer": "Plusieurs horodatages d’échantillonnage peuvent correspondre à la même image vidéo réelle, en particulier avec des fréquences d’image faibles ou variables. Des échantillons dupliqués sont fusionnés au lieu de générer des images artificiels."
        },
        {
          "question": "Qu’est-ce qu’une planches-contact vidéo ?",
          "answer": "Une planches-contact organise les images sélectionnées en une seule image. Les colonnes personnalisables, les tailles des miniatures et les horodatages le rendent utile pour examiner des images, collecter des références et organiser le contenu visuel."
        }
      ]
    }
  },
  "zip-manager": {
    "zh-Hant": {
      "title": "線上 ZIP 壓縮與解壓縮工具 - 封裝或解開檔案 | Tool4Furry",
      "description": "在瀏覽器本機建立和開啟 ZIP 檔案。支援資料夾打包、目錄瀏覽、選擇檔案、單項提取和批次 ZIP 下載。無需上傳伺服器，保留檔案目錄結構。",
      "h1": "ZIP 壓縮與解壓縮",
      "intro": "把檔案整理成 ZIP，或開啟現有的壓縮檔，選擇需要的內容下載。",
      "steps": [
        "**選擇模式：** 切換「建立 ZIP」或「開啟 ZIP」，根據需要進行打包或提取。",
        "**新增檔案：** 建立模式可以新增檔案和資料夾；開啟模式選擇已有 ZIP。",
        "**瀏覽與選擇：** 在右側檢視目錄結構，移除不需要打包的檔案，或在開啟模式選擇需要提取的內容。",
        "**產生與下載：** 建立 ZIP 後下載；開啟模式可單獨下載檔案，也可以將選取項重新打包為 ZIP 下載。"
      ],
      "limitations": [
        "支援建立常規 ZIP 歸檔，保留合法的相對檔案路徑。建立時最多 500 個檔案，單項不超過 32 MiB，累計輸入不超過 96 MiB。",
        "產生 ZIP 的輸出上限為 128 MiB。目前主要採用原始檔案位元組打包，不保證減少檔案體積。",
        "開啟 ZIP 時，歸檔最大 64 MiB，最多 500 個條目；單項解壓縮大小不超過 32 MiB，累計展開不超過 128 MiB。",
        "批次提取會將選取的檔案重新打包為 ZIP，仍需滿足建立 ZIP 的資源限制；不會直接寫入本機資料夾。",
        "不支援加密歸檔、ZIP64、危險路徑、異常壓縮比及目前解析器不支援的格式或檔名編碼。提取過程會校驗檔案大小與 CRC32。",
        "檔案讀取、打包和提取均在瀏覽器本機完成，不上傳或持久儲存。空目錄不保證保留，實際處理能力受瀏覽器與裝置資源影響。"
      ],
      "faq": [
        {
          "question": "ZIP 檔案會上傳到伺服器嗎？",
          "answer": "不會。檔案讀取、建立 ZIP、瀏覽歸檔及提取都在目前瀏覽器中完成，Tool4Furry 不會接收或持久儲存這些檔案。"
        },
        {
          "question": "建立 ZIP 能讓檔案變小嗎？",
          "answer": "不一定。目前工具主要是將檔案按原始位元組打包到 ZIP 歸檔中，沒有提供壓縮等級設定。建立 ZIP 便於整理和傳輸檔案，但不保證體積減小。"
        },
        {
          "question": "可以只提取 ZIP 中的部分檔案嗎？",
          "answer": "可以。開啟 ZIP 後，可以下載單個檔案，也可以勾選需要的檔案或資料夾，將選取的內容重新打包為一個 ZIP 下載。目前不會直接將整個目錄寫入本機資料夾。"
        },
        {
          "question": "為什麼有些 ZIP 無法開啟？",
          "answer": "加密、ZIP64、損壞、不安全路徑、異常壓縮比、超出資源限制或使用不受支援的格式和檔名編碼，都可能導致讀取失敗。可以檢查壓縮檔格式，或嘗試使用相容的 ZIP 檔案。"
        }
      ]
    },
    "ja": {
      "title": "オンライン ZIP 作成・展開ツール - ファイルの圧縮と取り出し | Tool4Furry",
      "description": "ブラウザーで ZIP を作成し、アーカイブのフォルダーを確認して、必要なファイルを取り出せます。フォルダーパス付きの圧縮に対応し、アップロードは不要です。",
      "h1": "ZIP 作成・展開",
      "intro": "手元のファイルから ZIP を作成できます。既存の ZIP を開き、必要なファイルだけダウンロードすることもできます。",
      "steps": [
        "**モードを選択** [作成] ZIP を選択して、ファイルまたは [開く ZIP] を選択してアーカイブを参照します。",
        "**ファイルを追加** Create モードでファイルやフォルダーを追加したり、Open モードで既存の ZIP を選択します。",
        "**ブラウズと選択** フォルダツリーを確認し、新しいアーカイブからファイルを削除するか、既存のファイルから抽出するファイルを選択します。",
        "**ダウンロード** 作成し、ダウンロード ZIP , 個々の抽出されたファイルをダウンロードします。, または新しいとして選択したコンテンツをエクスポート ZIP ."
      ],
      "limitations": [
        "安全な相対的なファイルパスを保存しながら、標準ZIPアーカイブを作成します。 作成は500ファイル、32ファイルごとのMiBと96入力のMiBをサポートしています。",
        "Generated ZIP 出力は 128 MiB に制限されます。 現在、保証されたサイズの縮小や構成可能な圧縮レベルなしでパッケージ化されています。",
        "オープニングサポートZIPのアーカイブ64 MiBと500エントリ。 各抽出されたファイルは、32 MiB、合計拡張されたデータの128 MiBに限定されています。",
        "選択したファイルを新しいZIPに再梱包し、作成制限の対象となるままにエクスポートします。 ローカルフォルダに直接書き込むことはありません。",
        "暗号化されたアーカイブ、ZIP64、安全でないパス、過度の圧縮比、サポートされていないフォーマットおよび互換性のないファイル名エンコーディングは拒否されます。 抽出されたファイルサイズとCRC32チェックサムが検証されます。",
        "アップロードや持続的なストレージなしでブラウザに滞在する処理。空のフォルダは保存されず、実用的な容量はデバイスとブラウザによって異なります。"
      ],
      "faq": [
        {
          "question": "私のZIPファイルはアップロードされていますか?",
          "answer": "いいえ。ブラウザでローカルにすべてのアーカイブZIPアーカイブを作成、読み、閲覧、抽出するTool4Furryは、ファイルを受け取るか、永続的に保存しません。"
        },
        {
          "question": "ZIP ファイルが小さくなりますか?",
          "answer": "必ずしもそうではありません。現在のツールは、設定可能な圧縮レベルなしで元のファイルバイトをパッケージ化します。 ZIP アーカイブは、ファイルを整理し、転送するのに便利ですが、出力が小さいことは保証されません。"
        },
        {
          "question": "私はZIPからいくつかのファイルを抽出することができますか?",
          "answer": "はい。個々のファイルをダウンロードするか、ファイルとフォルダを選択して新しいZIPとしてエクスポートします。 このツールは、抽出されたディレクトリをローカルのファイルシステムに直接書きません。"
        },
        {
          "question": "なぜ私はいくつかのZIPアーカイブを開くことができないのですか?",
          "answer": "暗号化またはZIP64アーカイブ、破損したファイル、危険なパス、過度の圧縮比、サポートされていない形式、互換性のないファイル名のエンコーディング、および現在のリソース制限を超えたアーカイブを拒否することができます。"
        }
      ]
    },
    "ko": {
      "title": "온라인 ZIP 압축 및 압축 풀기 | Tool4Furry",
      "description": "브라우저에서 ZIP을 만들고 폴더를 살펴보거나 필요한 파일을 꺼냅니다. 업로드 없이 폴더 경로를 유지해 압축하거나 선택한 내용을 다운로드하세요.",
      "h1": "ZIP 관리",
      "intro": "내 파일을 ZIP으로 묶거나 기존 압축 파일을 열어 필요한 파일만 다운로드하세요.",
      "steps": [
        "**모드 선택:** 파일을 묶으려면 ZIP 만들기, 압축을 살펴보려면 ZIP 열기를 선택하세요.",
        "**파일 추가:** 만들기 모드에서는 파일이나 폴더를 추가하고, 열기 모드에서는 기존 ZIP을 선택하세요.",
        "**찾기 및 선택:** 폴더 구조를 둘러보고 새 압축 파일에서 제외할 파일 또는 기존 압축 파일에서 꺼낼 파일을 선택하세요.",
        "**다운로드:** ZIP, 개별 파일 또는 선택한 내용을 묶은 새 ZIP을 저장하세요."
      ],
      "limitations": [
        "안전한 상대 경로를 유지하는 표준 ZIP 파일을 만듭니다. 파일은 최대 500개, 파일당 32 MiB, 전체 입력 96 MiB까지 지원합니다.",
        "생성됨 ZIP 산출은 128 MiB로 제한됩니다. 파일은 현재 보장된 크기 감소 또는 configurable 압축 수준 없이 포장됩니다.",
        "ZIP 파일은 최대 64 MiB, 항목 500개까지 열 수 있습니다. 압축 해제 후에는 파일당 32 MiB, 전체 128 MiB까지 지원합니다.",
        "선택한 파일은 새 ZIP으로 다시 묶으며 ZIP 생성 한도가 적용됩니다. 기기의 폴더에 직접 쓰지는 않습니다.",
        "암호화된 압축 파일, ZIP64, 안전하지 않은 경로, 압축률이 지나치게 높은 항목, 지원하지 않는 형식과 호환되지 않는 파일명 인코딩은 거부합니다. 압축을 푼 파일의 크기와 CRC32 체크섬을 검증합니다.",
        "브라우저에서 처리하며 파일을 업로드하거나 영구 저장하지 않습니다. 빈 폴더는 보존되지 않을 수 있습니다. 실제 처리 용량은 기기와 브라우저에 따라 달라집니다."
      ],
      "faq": [
        {
          "question": "ZIP 파일이 서버로 업로드되나요?",
          "answer": "아니요. ZIP 만들기, 읽기, 내용 보기와 압축 해제는 브라우저에서 이루어집니다. Tool4Furry는 파일을 받거나 영구 저장하지 않습니다."
        },
        {
          "question": "ZIP으로 묶으면 파일 크기가 줄어드나요?",
          "answer": "항상 작아지는 것은 아닙니다. 현재 도구는 압축 수준을 따로 설정하지 않고 원본 파일의 바이트를 ZIP으로 묶습니다. 파일 정리와 전송에는 유용하지만 크기가 줄어든다는 보장은 없습니다."
        },
        {
          "question": "ZIP에서 일부 파일만 꺼낼 수 있나요?",
          "answer": "예. 개별 파일을 내려받거나 파일과 폴더를 골라 새 ZIP으로 내보낼 수 있습니다. 기기의 파일 시스템에 압축을 푼 디렉터리를 직접 쓰지는 않습니다."
        },
        {
          "question": "일부 ZIP 파일을 열 수 없는 이유는 무엇인가요?",
          "answer": "암호화된 압축 파일, ZIP64, 손상된 파일, 안전하지 않은 경로, 과도한 압축률, 지원하지 않는 형식, 호환되지 않는 파일명 인코딩이나 리소스 한도를 초과한 압축 파일은 거부될 수 있습니다."
        }
      ]
    },
    "es": {
      "title": "Gestor de archivos ZIP en línea – Crear, explorar y extraer ZIP | Tool4Furry",
      "description": "Crea archivos ZIP con carpetas, explora su contenido y extrae archivos.",
      "h1": "Gestor de archivos ZIP",
      "intro": "Crear un ZIP de sus archivos, o abrir un archivo existente para navegar y descargar lo que necesita.",
      "steps": [
        "**Elija un modo** Seleccione Crear ZIP para empaquetar archivos o Abrir ZIP para navegar por un archivo.",
        "**Agregar archivos** Agregar archivos o una carpeta en el modo Crear, o elegir un existente ZIP en modo Abierto.",
        "**Navega y selecciona** Revise el árbol de carpetas, retire archivos de un nuevo archivo, o seleccione archivos para extraer de uno existente.",
        "**Descargar** Crear y descargar un ZIP, descargar un archivo extraído individual, o exportar contenidos seleccionados como nuevo ZIP."
      ],
      "limitations": [
        "Crear archivos estándar ZIP preservando caminos de archivo relativos seguros. Creación soporta hasta 500 archivos, 32 MiB por archivo y 96 MiB de entrada.",
        "La salida generada ZIP se limita a 128 MiB. Los archivos se envasan actualmente sin reducción de tamaño garantizado o niveles de compresión configurables.",
        "Soportes de apertura ZIP archivos hasta 64 MiB y 500 entradas. Cada archivo extraído se limita a 32 MiB, con 128 MiB de datos totales ampliados.",
        "Exportar archivos seleccionados los reempaca en un nuevo ZIP y permanece sujeto a límites de creación. No escribe directamente a una carpeta local.",
        "Se rechazan archivos cifrados, ZIP64, caminos inseguros, ratios de compresión excesivas, formatos no soportados y codificación de nombres de archivo incompatibles. Se validan tamaños de archivos extracted y sumas de comprobación CRC32.",
        "Procesar permanece en su navegador sin cargas o almacenamiento persistente. Las carpetas vacías pueden no ser preservadas, y la capacidad práctica depende de su dispositivo y navegador."
      ],
      "faq": [
        {
          "question": "¿Están cargados mis archivos ZIP?",
          "answer": "No. Crear, leer, navegar y extraer archivos ZIP todos suceden localmente en su navegador. Tool4Furry no recibe o almacena constantemente sus archivos."
        },
        {
          "question": "¿Creará un ZIP hacer mis archivos más pequeños?",
          "answer": "No necesariamente. La herramienta actual empaqueta los bytes originales de archivos sin niveles de compresión configurables. ZIP archivos son útiles para la organización y transferencia de archivos, pero la producción más pequeña no está garantizada."
        },
        {
          "question": "¿Puedo extraer sólo algunos archivos de un ZIP?",
          "answer": "Sí. Descargue un archivo individual o seleccione archivos y carpetas para exportarlos como nuevo ZIP. La herramienta no escribe directamente el directorio extraído a su sistema de archivos local."
        },
        {
          "question": "¿Por qué no puedo abrir algunos archivos ZIP?",
          "answer": "Archivos cifrados o ZIP64, archivos dañados, caminos inseguros, ratios de compresión excesivas, formatos no soportados, codificación de nombres de archivo incompatibles y archivos más allá de los límites de recursos actuales pueden ser rechazados."
        }
      ]
    },
    "pt-BR": {
      "title": "Criar e extrair ZIP online | Tool4Furry",
      "description": "Crie arquivos ZIP com suas pastas, explore o conteúdo de ZIPs e baixe os arquivos selecionados no navegador, sem enviar seus dados.",
      "h1": "Gerenciador de ZIP",
      "intro": "Crie um ZIP com seus arquivos ou abra um ZIP existente para ver o conteúdo e baixar o que precisa.",
      "steps": [
        "**Escolha um modo** Selecione Crie ZIP para pacotes de arquivos ou Abra ZIP para navegar em um arquivo.",
        "**Adicionar arquivos** Adicione arquivos ou uma pasta no modo Criar, ou escolha um ZIP existente no modo Aberto.",
        "**Explorar e selecionar** Examine a árvore de pasta, remova arquivos de um novo arquivo ou selecione arquivos para extrair de um existente.",
        "**Baixar** Criar e baixar um ZIP, baixar um arquivo extraído individual ou exportar conteúdos selecionados como um novo ZIP."
      ],
      "limitations": [
        "Crie arquivos ZIP padrão preservando caminhos relativos seguros. Aceita até 500 arquivos, com até 32 MiB por arquivo e 96 MiB no total.",
        "A saída ZIP gerada é limitada a 128 MiB. Os arquivos são atualmente embalados sem redução de tamanho garantida ou níveis de compressão configuráveis.",
        "A abertura suporta arquivos ZIP até 64 MiB e 500 entradas. Cada arquivo extraído é limitado a 32 MiB, com 128 MiB de dados expandidos totais.",
        "Exportar os arquivos selecionados cria um novo ZIP e segue os mesmos limites de criação. A ferramenta não grava diretamente em uma pasta local.",
        "Arquivos criptografados, ZIP64, caminhos inseguros, taxas excessivas de compressão, formatos incompatíveis e codificações de nomes não reconhecidas são rejeitados. A ferramenta verifica o tamanho e o CRC32 dos arquivos extraídos.",
        "O processamento permanece no seu navegador sem uploads ou armazenamento persistente. As pastas vazias podem não ser preservadas e a capacidade prática depende do seu dispositivo e navegador."
      ],
      "faq": [
        {
          "question": "Os meus arquivos ZIP estão carregados?",
          "answer": "Não. Criar, ler, navegar e extrair arquivos ZIP acontecem todos localmente no seu navegador. Tool4Furry não recebe ou armazena persistentemente os seus arquivos."
        },
        {
          "question": "Criar um ZIP vai tornar os meus arquivos menores?",
          "answer": "Não necessariamente. A ferramenta atual empacotam os bytes do arquivo original sem níveis de compressão configuráveis. Arquivos ZIP são úteis para organizar e transferir arquivos, mas uma saída menor não é garantida."
        },
        {
          "question": "Posso extrair apenas alguns arquivos de um ZIP?",
          "answer": "Sim. Baixe um arquivo individual ou selecione arquivos e pastas para exportá-los como um novo ZIP. A ferramenta não escreve diretamente o diretório extraído para o seu sistema de arquivos local."
        },
        {
          "question": "Porque não posso abrir alguns arquivos ZIP?",
          "answer": "Arquivos criptografados ou ZIP64, arquivos danificados, caminhos inseguros, índices de compressão excessivos, formatos não suportados, codificações de nomes de arquivos incompatíveis e arquivos além dos limites atuais de recursos podem ser rejeitados."
        }
      ]
    },
    "de": {
      "title": "ZIP online erstellen, öffnen und entpacken | Tool4Furry",
      "description": "Erstelle ZIP-Archive mit Ordnerstruktur, durchsuche bestehende Archive und lade ausgewählte Dateien herunter. Alles läuft lokal im Browser.",
      "h1": "ZIP-Manager",
      "intro": "Erstelle aus deinen Dateien ein ZIP oder öffne ein vorhandenes Archiv und lade die gewünschten Dateien herunter.",
      "steps": [
        "**Modus auswählen** Wähle „ZIP erstellen“, um Dateien zu packen, oder „ZIP öffnen“, um ein Archiv zu durchsuchen.",
        "**Dateien hinzufügen** Füge im Erstellmodus Dateien oder einen Ordner hinzu oder wähle beim Öffnen ein vorhandenes ZIP.",
        "**Durchsuchen und auswählen** Prüfe den Ordnerbaum. Entferne Dateien aus einem neuen Archiv oder wähle Dateien zum Entpacken aus.",
        "**Herunterladen** Erstelle ein ZIP, lade eine entpackte Datei einzeln herunter oder speichere die Auswahl als neues ZIP."
      ],
      "limitations": [
        "Erstellt Standard-ZIP-Archive und erhält sichere relative Dateipfade. Unterstützt bis zu 500 Dateien, 32 MiB pro Datei und 96 MiB Eingabe insgesamt.",
        "Das erstellte ZIP ist auf 128 MiB begrenzt. Die Kompressionsstufe lässt sich nicht einstellen. Eine kleinere Ausgabe ist nicht garantiert.",
        "Öffnet ZIP-Archive bis 64 MiB und 500 Einträge. Jede entpackte Datei darf bis 32 MiB groß sein, insgesamt bis 128 MiB.",
        "Eine Auswahl wird in ein neues ZIP gepackt. Es gelten dieselben Limits wie beim Erstellen. Ein direktes Entpacken in einen lokalen Ordner ist nicht möglich.",
        "Verschlüsselte Archive, ZIP64, unsichere Pfade, übermäßige Kompressionsraten, nicht unterstützte Formate und inkompatible Dateinamenkodierungen werden abgelehnt. Dateigröße und CRC32-Prüfsumme entpackter Dateien werden überprüft.",
        "Die Verarbeitung läuft lokal im Browser ohne Upload oder dauerhafte Speicherung. Leere Ordner können entfallen. Die praktische Kapazität hängt vom Gerät und Browser ab."
      ],
      "faq": [
        {
          "question": "Werden meine ZIP-Dateien hochgeladen?",
          "answer": "Nein. Dein Browser erstellt, liest, durchsucht und entpackt die Archive. Tool4Furry erhält und speichert deine Dateien nicht dauerhaft."
        },
        {
          "question": "Werden meine Dateien beim Erstellen eines ZIP kleiner?",
          "answer": "Nicht unbedingt. Das ZIP enthält die ursprünglichen Dateidaten und hat keine einstellbare Kompressionsstufe. Es hilft beim Ordnen und Weitergeben, garantiert aber keine Größenersparnis."
        },
        {
          "question": "Kann ich nur bestimmte Dateien aus dem ZIP entpacken?",
          "answer": "Ja. Lade eine Datei einzeln herunter oder exportiere ausgewählte Dateien und Ordner als neues ZIP. Das Tool schreibt keine Ordner direkt in dein Dateisystem."
        },
        {
          "question": "Warum lassen sich manche ZIP-Archive nicht öffnen?",
          "answer": "Verschlüsselte ZIPs, ZIP64, beschädigte Dateien, unsichere Pfade, übermäßige Kompressionsraten, nicht unterstützte Formate, inkompatible Dateinamenkodierungen und zu große Archive werden möglicherweise abgelehnt."
        }
      ]
    },
    "fr": {
      "title": "Créer, consulter et extraire des archives ZIP en ligne | Tool4Furry",
      "description": "Créez des archives ZIP, parcourez leur contenu ou extrayez des fichiers directement dans le navigateur.",
      "h1": "Gestionnaire ZIP",
      "intro": "Créez une archive ZIP avec vos fichiers ou ouvrez une archive existante pour parcourir et télécharger son contenu.",
      "steps": [
        "**Choisissez un mode** Sélectionnez Créez ZIP pour emballer des fichiers ou Ouvrez ZIP pour parcourir une archive.",
        "**Ajouter des fichiers** Ajoutez des fichiers ou un dossier en mode Créer, ou choisissez un ZIP existant en mode Ouvrir.",
        "**Parcourir et sélectionner** Consultez l’arbre de dossier, supprimez les fichiers d’un nouvel archive ou sélectionnez les fichiers à extraire d’un archive existant.",
        "**Télécharger** Créer et télécharger un ZIP, télécharger un fichier extrait individuel ou exporter le contenu sélectionné en tant que nouveau ZIP."
      ],
      "limitations": [
        "Créer des archives ZIP standard tout en préservant des chemins de fichiers relatifs sécurisés. La création prend en charge jusqu’à 500 fichiers, 32 MiB par fichier et 96 MiB d’entrée.",
        "La sortie ZIP générée est limitée à 128 MiB. Les fichiers sont actuellement emballés sans réduction de taille garantie ni ni niveaux de compression configurables.",
        "L’ouverture prend en charge les archives ZIP jusqu’à 64 MiB et 500 entrées. Chaque fichier extrait est limité à 32 MiB, avec 128 MiB de données totalement étendues.",
        "L’exportation de fichiers sélectionnés les réemballe dans un nouveau ZIP et reste soumise à des limites de création. Il n’écrit pas directement dans un dossier local.",
        "Les archives cryptées, ZIP64, les chemins non sécurisés, les ratios de compression excessifs, les formats non pris en charge et les codes de noms de fichiers incompatibles sont rejetés. Les tailles de fichiers extraites et les sumes de contrôle CRC32 sont validées.",
        "Le traitement reste dans votre navigateur sans envoi à un serveur ni stockage permanent. Les dossiers vides peuvent ne pas être conservés, et la capacité pratique dépend de votre appareil et de votre navigateur."
      ],
      "faq": [
        {
          "question": "Mes fichiers ZIP sont-ils envoyés à un serveur ?",
          "answer": "La création, la lecture, la navigation et l’extraction d’archives ZIP se font tous localement dans votre navigateur. Tool4Furry ne reçoit pas ou ne stocke pas constamment vos fichiers."
        },
        {
          "question": "La création d’un ZIP rendra-t-elle mes fichiers plus petits ?",
          "answer": "Pas forcément. L’outil actuel emballe les octets du fichier original sans niveaux de compression configurables. Les archives ZIP sont utiles pour organiser et transférer des fichiers, mais une sortie plus petite n’est pas garantie."
        },
        {
          "question": "Je ne peux extraire que quelques fichiers d’un ZIP ?",
          "answer": "- Oui, c’est vrai. Téléchargez un fichier individuel ou sélectionnez des fichiers et des dossiers pour les exporter sous forme de nouveau ZIP. L’outil n’écrit pas directement le répertoire extrait dans votre système de fichiers local."
        },
        {
          "question": "Pourquoi je ne peux pas ouvrir des archives postales ?",
          "answer": "Les archives chiffrées ou ZIP64, les fichiers endommagés, les chemins non sécurisés, les ratios de compression excessifs, les formats non pris en charge, les codes de noms de fichiers incompatibles et les archives au-delà des limites des ressources actuelles peuvent être rejetées."
        }
      ]
    }
  }
} as const;
