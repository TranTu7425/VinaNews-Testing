/**
 * Tiện ích kiểm duyệt bình luận bằng quy tắc từ khóa (Rule-based Moderation)
 * Hỗ trợ chuẩn hóa tiếng Việt, loại bỏ ký tự đặc biệt, chuẩn hóa số thành chữ để chống lách luật.
 */

// Danh sách các từ tục tĩu, chửi thề (có dấu - bắt buộc khớp chính xác từ)
const BANNED_WORDS_ACCENTED = new Set([
  "địt", "địt mẹ", "địt cụ", "địt con mẹ", "địt cha", "địt cmn",
  "đéo", "đéo mẹ", "đéo biết", "đéo cần", "đéo thèm",
  "lồn", "cái lồn", "lồn mẹ", "con lồn",
  "cặc", "củ cặc", "ăn cặc",
  "buồi", "đầu buồi", "ăn buồi",
  "cứt", "ăn cứt",
  "đĩ", "con đĩ", "đĩ chó", "đĩ mẹ",
  "chịch", "chịch nhau", "phịch", "nứng", "nứng lồn", "nứng cặc"
]);

// Danh sách viết tắt hoặc từ không dấu không gây xung đột với từ tiếng Việt bình thường
const BANNED_WORDS_UNSIGNED = new Set([
  "đm", "dm", "dkm", "đkm", "cmn", "dcm", "đcm", "vcl", "vkl", "đệt", "det",
  "dit", "ditme", "ditmemay", "ditcu", "ditconme", "deome", "deobiet", "deocan",
  "anlon", "ancac", "anbuoi", "ancut", "conbede"
]);

// Danh sách các cụm từ thù hằn, phân biệt, kỳ thị (so khớp cụm từ con)
const BANNED_PHRASES = [
  "bắc kỳ", "nam kỳ", "bac ky", "nam ky", "bac ki", "nam ki",
  "mọi rợ", "mọi miên", "hồi mọi", "đồ mọi",
  "bê đê", "lũ bê đê", "con bê đê", "đồ bê đê"
];

/**
 * Loại bỏ dấu tiếng Việt để so khớp không dấu
 */
function removeAccents(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d");
}

/**
 * Chuẩn hóa các số viết giống chữ cái (chống lách luật bằng số)
 */
function normalizeCharacters(str: string): string {
  return str
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/8/g, "b");
}

/**
 * Hàm kiểm duyệt nội dung bình luận
 * @param content Nội dung bình luận cần kiểm tra
 * @returns { approved: boolean, reason?: string }
 */
export function moderateComment(content: string): { approved: boolean; reason?: string } {
  if (!content || content.trim() === "") {
    return { approved: true };
  }

  // 1. Chuẩn hóa cơ bản: viết thường
  const lowerContent = content.toLowerCase();

  // 2. Kiểm tra trực tiếp các cụm từ thù hằn, kỳ thị (phổ biến)
  for (const phrase of BANNED_PHRASES) {
    // Kiểm tra nguyên bản
    if (lowerContent.includes(phrase)) {
      return { approved: false, reason: "Nội dung chứa từ ngữ kỳ thị, phân biệt hoặc thù hằn." };
    }
    
    // Kiểm tra không dấu của cụm từ thù hằn
    const unsignedContent = removeAccents(lowerContent);
    if (unsignedContent.includes(removeAccents(phrase))) {
      return { approved: false, reason: "Nội dung chứa từ ngữ kỳ thị, phân biệt hoặc thù hằn." };
    }
  }

  // 3. Loại bỏ tất cả ký tự đặc biệt, dấu câu để lấy văn bản thuần (chữ và số)
  // Ví dụ: "đ.é.o" -> "đéo", "đ*o" -> "đo"
  const cleanPunctuation = lowerContent.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'@+*]/g, "");
  
  // Chuẩn hóa số thành chữ trên chuỗi sạch ký tự đặc biệt
  const normalizedText = normalizeCharacters(cleanPunctuation);

  // 4. So khớp theo từng từ đơn (Word-by-word matching)
  // Tách văn bản thành các từ độc lập để tránh nhận diện nhầm (ví dụ: "danh mục" chứa "dm")
  const words = normalizedText.split(/\s+/).filter(w => w !== "");
  const unsignedWords = words.map(w => removeAccents(w));

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const unsignedWord = unsignedWords[i];

    // a. Kiểm tra khớp chính xác từ cấm có dấu
    if (BANNED_WORDS_ACCENTED.has(word)) {
      return { approved: false, reason: "Nội dung chứa từ ngữ thô tục hoặc chửi thề." };
    }

    // b. Kiểm tra khớp chính xác từ cấm không dấu
    if (BANNED_WORDS_UNSIGNED.has(unsignedWord)) {
      return { approved: false, reason: "Nội dung chứa từ ngữ thô tục hoặc chửi thề." };
    }

    // c. Kiểm tra ghép từ liền kề (ví dụ: "địt" + "mẹ" thành "địtmẹ", "địt" + "cụ" thành "địtcụ")
    if (i < words.length - 1) {
      const doubleWord = `${word} ${words[i+1]}`;
      const doubleWordUnsigned = `${unsignedWord}${unsignedWords[i+1]}`;
      const doubleWordUnsignedSpaced = `${unsignedWord} ${unsignedWords[i+1]}`;

      if (BANNED_WORDS_ACCENTED.has(doubleWord)) {
        return { approved: false, reason: "Nội dung chứa từ ngữ thô tục hoặc chửi thề." };
      }
      if (BANNED_WORDS_UNSIGNED.has(doubleWordUnsigned) || BANNED_WORDS_UNSIGNED.has(doubleWordUnsignedSpaced)) {
        return { approved: false, reason: "Nội dung chứa từ ngữ thô tục hoặc chửi thề." };
      }
    }
  }

  // 5. Kiểm tra dạng dính liền hoàn toàn không khoảng trắng (ví dụ: "địtmẹmày" -> "ditmemay")
  const absoluteCompact = removeAccents(normalizedText.replace(/\s+/g, ""));
  for (const word of BANNED_WORDS_UNSIGNED) {
    // Chỉ check dính liền cho các từ dài từ 3 ký tự trở lên để tránh false positive (như "dm" trong "danhmuc")
    if (word.length >= 3 && absoluteCompact.includes(word)) {
      return { approved: false, reason: "Nội dung chứa từ ngữ thô tục hoặc chửi thề." };
    }
  }

  return { approved: true };
}
