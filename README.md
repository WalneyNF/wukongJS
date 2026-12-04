<p align="center">
  <img src="logo/LOGO.png">
</p>

<h1 align="center">Wukong JS (<a href="https://www.computerchess.org.uk/ccrl/404/cgi/compare_engines.cgi?family=Wukong&print=Rating+list&print=Results+table&print=LOS+table&print=Ponder+hit+table&print=Eval+difference+table&print=Comopp+gamenum+table&print=Overlap+table&print=Score+with+common+opponents">1876 Elo</a>) CCRL</h1>
<h3 align="center">Didactic javascript chess engine</h3>
<h4 align="center">by</h4>
<h4 align="center">Code Monkey King</h4>
<p align="center">
  <a href="https://github.com/maksimKorzh/wukongJS/raw/main/releases">Old versions</a> |
  <a href="https://github.com/maksimKorzh/wukongJS/raw/main/releases/WukongJS_v1.5.zip">Download</a> |
  <a href="https://maksimkorzh.github.io/wukongJS/wukong.html">Play online</a> |
  <a href="https://maksimkorzh.github.io/wukongJS/wukong-mobile.html">Mobile version</a>
</p>
<hr>
<p align="center">
  <a href="https://maksimkorzh.github.io/wukongJS/integration/wukong_chessboardjs.html">chessboardjs integration</a>
</p>
<hr>
<p align="center">
  <a href="https://github.com/maksimKorzh/wukongJS/blob/main/docs/ABOUT.MD">About</a> |
  <a href="https://github.com/maksimKorzh/wukongJS/blob/main/docs/UCI.MD">Install as UCI</a> |
  <a href="https://github.com/maksimKorzh/wukongJS/blob/main/docs/API.MD">API docs</a> |
  <a href="https://github.com/maksimKorzh/wukongJS/blob/main/docs/SPECS.MD">Tech specs</a> |
  <a href="https://github.com/maksimKorzh/wukongJS/blob/main/docs/CREDITS.MD">Credits</a> |
  <a href="https://github.com/maksimKorzh/wukongJS/issues">Support</a>
</p>
<hr>
<p align="center">
  <a href="https://www.patreon.com/code_monkey_king"><strong>DONATE</strong></a><br>
  <a href="https://www.youtube.com/channel/UCB9-prLkPwgvlKKqDgXhsMQ/playlists">Chess programming -YouTube channel</a><br>
  <small>freesoft.for.people@gmail.com</small>
</p>



 



## WMK — Integração Arena / Node.js

Contribuição de Walney Moreira Klein ao transporte UCI; motor original de Code Monkey King.

Requisitos: Node.js 18 ou superior (preferencialmente uma versão LTS suportada). Não é necessário npm install.

1. Execute `INICIAR-UCI.bat` e digite `uci`, `isready`, `position startpos`, `go depth 4` e, após bestmove, `quit`.
2. Execute `TESTAR-UCI.bat` para verificar handshake, movimento legal e interrupção de busca.
3. No PowerShell, execute `(Get-Command node.exe).Source` para descobrir o executável.
4. No Arena, em Engine Management > Details, informe esse executável em Command Line e o caminho absoluto de uci.js entre aspas em Command Line Parameters. Selecione UCI e clique Apply.

O transporte usa worker_threads para manter a entrada responsiva durante buscas. Suporta stop, go infinite, depth, movetime e relógios em ordem variável. A parada retorna o melhor movimento legal recebido até então (ou um movimento legal inicial). Cada busca cria um worker novo; não preserva a tabela hash entre buscas. Não suporta MultiPV, ponder, searchmoves ou nodes nesta revisão. O núcleo original permanece intacto.

Testes no Arena/Windows ainda precisam ser executados. Esta contribuição não altera nem presume a licença do motor original.
