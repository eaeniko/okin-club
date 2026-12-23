# Texts of the Forum demo (spec 005)

Chosen by the AI with the spec (2026-12-22); the owner reviews them on the preview (P-049, item 9). They become
`src/features/demos/forum/` dictionaries. Every person, post and number is invented. The prototype (canvas v4) has them only
in Portuguese; the English is written here.

## Communities
| Id | English | Portuguese | Description (en / pt) |
|---|---|---|---|
| `all` | All | Tudo | Everything the Okin community is talking about. / Tudo o que a comunidade Okin anda conversando. |
| `general` | General | Geral | Free talk and things you made. / Conversa livre e coisas que você fez. |
| `study` | Study | Estudos | Courses, methods and questions from people learning. / Cursos, métodos e dúvidas de quem está aprendendo. |
| `routine` | Routine | Rotina | Habits, focus and lighter ways to get things done. / Hábitos, foco e jeitos mais leves de dar conta. |
| `reading` | Reading and watching | Leituras e séries | Books, series and games: tips and reviews. / Livros, séries e jogos: indicações e resenhas. |

## Sample posts (newest first)
| Community | Author | Age | Tag | Votes | Title (en / pt) | Body (en / pt) |
|---|---|---|---|---|---|---|
| study | @nina | 20 min | Chat | 9 | Flashcards or summaries for vocabulary? / Flashcards ou resumos para vocabulário? | I switch every week and remember neither. / Troco toda semana e não lembro de nenhum. |
| routine | @marina | 2 h | Question | 41 | How do you plan the week without being hard on yourself? / Como vocês planejam a semana sem se cobrar demais? | I planned it all on Sunday and gave up by Wednesday. / Planejei tudo no domingo e na quarta já tinha desistido. |
| general | @rafa | 5 h | Showing | 87 | I drew my first pixel art of the Oki / Fiz meu primeiro pixel art do Oki | It took two evenings. Tips are welcome! / Levei duas noites. Aceito dicas! |
| study | @leo | yesterday | Question | 31 | How do you go back to a course after a break? / Como vocês voltam para um curso depois de uma pausa? | Two weeks off and now every lesson feels heavy. / Duas semanas parado e agora toda aula parece pesada. |
| reading | @ju | yesterday | Tip | 23 | Finished a long sci-fi series. What next? / Terminei uma série longa de ficção científica. E agora? | I liked the politics more than the battles. / Gostei mais da política do que das batalhas. |

## Sample replies
| Post | Author | English | Portuguese |
|---|---|---|---|
| marina | @rafa | I plan only three things a day. The rest is a bonus. | Planejo só três coisas por dia. O resto é bônus. |
| marina | @ju | One fixed day off a week takes the weight off. | Um dia de folga fixo na semana tira o peso. |
| rafa | @marina | The eyes came out great! | Os olhos ficaram ótimos! |
| leo | @ana | I start with the shortest lesson. The rest follows. | Começo pela aula mais curta. O resto vem junto. |
| leo | @rafa | I watch the last lesson again before a new one. | Vejo a última aula de novo antes de uma nova. |
| leo | @bia | Ten minutes a day, with no goal for the first week. | Dez minutos por dia, sem meta na primeira semana. |
| ju | @leo | Look for stories about empires and councils. Fewer battles. | Procura histórias de impérios e conselhos. Menos batalhas. |

The post by @nina has no reply, so "Waiting for a reply" is never empty at the start.

## Tags
Question · Showing · Tip · Chat / Pergunta · Mostrei · Indicação · Conversa

## Controls and screens
| Part | English | Portuguese |
|---|---|---|
| Example notice (AC-17) | Example posts by made-up people. The Forum is not open yet. | Posts de exemplo, de pessoas inventadas. O Forum ainda não abriu. |
| Community control (label) | Community | Comunidade |
| Order control | Order: Newest · Most voted · Waiting for a reply | Ordem: Mais novos · Mais votados · Esperando resposta |
| Empty filter | Nothing here yet. Start a topic? | Nada aqui ainda. Que tal começar um tópico? |
| Vote buttons | Vote up ({title}) · Vote down ({title}) | Votar a favor ({title}) · Votar contra ({title}) |
| Points | Your points: {n} · Voting down costs 1 point. | Seus pontos: {n} · Votar contra custa 1 ponto. |
| No points left | You have no points left to vote down. | Você não tem mais pontos para votar contra. |
| Replies count | {n} replies / 1 reply | {n} respostas / 1 resposta |
| Back | Back to the posts | Voltar para os posts |
| This helped | This helped / Helped ✓ | Essa ajudou / Ajudou ✓ |
| About (narrow screens) | About this community | Sobre a comunidade |
| Mission | Community mission: replies that helped someone this week. {n} of 50 | Missão da comunidade: respostas que ajudaram alguém nesta semana. {n} de 50 |
| Rules title | Rules | Combinados |
| Rules | 1. Kindness first · 2. Mark spoilers · 3. No spam · 4. No personal info, yours or anyone's | 1. Gentileza primeiro · 2. Marque spoilers · 3. Nada de spam · 4. Nada de dados pessoais, seus ou de ninguém |
| You | You · now | Você · agora |

## Writing
| Part | English | Portuguese |
|---|---|---|
| Start button | Start a topic | Começar um tópico |
| Form fields | Community · Tag · Title · Text (optional) | Comunidade · Etiqueta · Título · Texto (opcional) |
| Limits | Up to {n} characters | Até {n} caracteres |
| Post / Cancel | Post · Cancel | Publicar · Cancelar |
| Reply field | Write a reply | Escreva uma resposta |
| Reply button | Reply | Responder |
| Reply examples | Same here. I'll follow this one! · A day off each week saved me. | Também passo por isso. Vou acompanhar! · Um dia de folga por semana me salvou. |
| Empty title / reply | Write something first. | Escreva algo antes. |

## Status sentences (role="status")
| Action | English | Portuguese |
|---|---|---|
| Vote / undo | You voted up "{title}": {n} votes. / Vote removed: {n} votes. | Você votou a favor de "{title}": {n} votos. / Voto retirado: {n} votos. |
| Vote down / undo | You voted down "{title}": {n} votes, 1 point spent. / Vote removed: {n} votes, 1 point back. | Você votou contra "{title}": {n} votos, 1 ponto gasto. / Voto retirado: {n} votos, 1 ponto de volta. |
| This helped / undo | You told {author} it helped. / Mark removed. | Você disse a {author} que ajudou. / Marcação retirada. |
| Topic posted | Topic posted in {community}. | Tópico publicado em {community}. |
| Reply posted | Reply posted. | Resposta publicada. |
| Mission reached | Mission reached: 50 replies helped someone! | Missão cumprida: 50 respostas ajudaram alguém! |
