/**
 * Gera o código "PIX copia e cola" (BR Code estático) seguindo o padrão do Banco Central.
 */

type DadosPix = {
  chave: string;
  nome: string; // até 25 caracteres
  cidade: string; // até 15 caracteres
  valor: number;
  txid?: string; // até 25 caracteres alfanuméricos; "***" quando não houver
};

function campo(id: string, valor: string) {
  return id + valor.length.toString().padStart(2, "0") + valor;
}

function crc16(texto: string) {
  let crc = 0xffff;

  for (let i = 0; i < texto.length; i++) {
    crc ^= texto.charCodeAt(i) << 8;

    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function gerarPixCopiaECola({ chave, nome, cidade, valor, txid = "***" }: DadosPix) {
  const conteudo =
    campo("00", "01") +
    campo("26", campo("00", "br.gov.bcb.pix") + campo("01", chave)) +
    campo("52", "0000") +
    campo("53", "986") +
    campo("54", valor.toFixed(2)) +
    campo("58", "BR") +
    campo("59", nome.slice(0, 25)) +
    campo("60", cidade.slice(0, 15)) +
    campo("62", campo("05", txid.slice(0, 25))) +
    "6304";

  return conteudo + crc16(conteudo);
}
