// Mode à deux : la voix de Lucie, la meilleure amie d'Élise. La phrase d'Adrien (celle du mode solo) sert de clé.
//  r : ce qu'il dit à la place quand ils sont deux ; q : qui parle ; s : la suite, [qui, quoi] (A : Adrien, L : Lucie, E : Élise). La suite n'est dite qu'une fois.
export const PROLOGUE={
  adrien:[['24 décembre 2006.\nJ’avais onze ans. Élise en avait sept.',4.8],['Nous faisions un bonhomme de neige dans le jardin.\nIl ne manquait que le nez.',5.2],['J’ai dit : « Je vais chercher une carotte.\nCinq minutes. »',4.8],['Quand je suis ressorti, le bonhomme de neige était fini.\nÉlise n’était plus là.',5.6],['Vingt ans plus tard, j’ai reçu une lettre.\nLe même jour, Lucie m’a appelé.',5.2]],
  lucie:[['24 décembre 2006.\nJ’avais sept ans. Élise était ma meilleure amie.',4.8],['J’étais à ma fenêtre, en face de leur jardin.\nJ’ai vu arriver un homme immense, avec une hotte.',5.6],['J’ai fermé les rideaux.\nQuand je les ai rouverts, Élise n’était plus là.',5.2],['Je l’ai dit à tout le monde. Personne ne m’a crue.\nAlors, je me suis tue.',5.2],['Vingt ans plus tard, j’ai reçu une lettre.\nJ’ai appelé son frère.',4.8]]};
export const REPLIQUES={
  // la route
  'Un arbre en travers. Il va falloir finir à pied.':{s:[['L','Je n’ai pas dormi depuis cette lettre.'],['A','Tu n’étais pas obligée de venir.'],['L','Si.']]},
  'Son écriture. Celle de ses sept ans.':{s:[['L','La mienne disait : « Lucie, tu as fermé les rideaux. »'],['A','Quels rideaux ?'],['L','Plus tard.']]},
  'Le village est vide depuis des années.':{s:[['L','Vide de gens, oui.']]},
  'Il regardait de l’autre côté. J’en suis certain.':{s:[['L','Je l’ai vu aussi.']]},
  '« Ne l’appelez pas. » Qui écrit une chose pareille ?':{s:[['L','Quelqu’un qui savait.']]},
  'Ils étaient au bout du chemin.':{s:[['L','Tu les as quittés des yeux. Moi aussi.']]},
  'Des clochettes. Au loin, comme sur un traîneau.':{s:[['L','Ce n’est pas un traîneau.'],['A','Tu les as déjà entendues ?'],['L','Une fois.']]},
  'Il me suit.':{r:'Il nous suit.'},
  // la place
  'Ils tournent tous le dos. Ils regardent le sapin.':{s:[['L','À deux, on peut les surveiller tous. Ne regarde pas du même côté que moi.']]},
  'La maison. Le noir complet.':{s:[['L','La mienne était juste en face. C’était cette fenêtre-là.'],['A','Quelle fenêtre ?'],['L','Celle d’où j’ai tout vu.']]},
  'Tout est noir là-dedans. Il me faut du courant avant d’entrer.':{r:'Tout est noir là-dedans. Il nous faut du courant avant d’entrer.'},
  'Il ne bouge pas tant que je le regarde.':{r:'Il ne bouge pas tant que l’un de nous le regarde.'},
  'Si je lui tournais le dos, un instant…':{r:'Si on lui tournait le dos tous les deux, un instant…'},
  'Quelqu’un vient. Il faut que je me cache.':{r:'Quelqu’un vient. Il faut se cacher.'},
  'Il est parti. Il cherchait quelqu’un.':{s:[['L','C’est lui. C’est lui que j’ai vu, ce soir-là.'],['A','Tu m’avais parlé d’un monsieur. J’ai cru que tu inventais.'],['L','Tout le monde l’a cru.']]},
  'Ce n’est pas un homme. C’est trop grand.':{s:[['L','Ne le regarde pas. Surtout, ne le regarde pas.']]},
  // la maison
  'Ça sent le feu de bois. Quelqu’un vient de l’éteindre.':{s:[['L','Je n’étais jamais revenue ici.']]},
  'Ma console. J’étais assis là, ce soir-là. Quarante minutes. Pas cinq.':{s:[['L','Tu avais onze ans, Adrien.']]},
  'Et cette phrase… c’est lui qui l’écrit.':{s:[['L','Alors, pendant vingt ans, j’ai cru que j’avais mal fait.']]},
  'Rien n’a bougé. Même le lit est fait.':{s:[['L','On dormait là toutes les deux, tête-bêche. Elle parlait en dormant.']]},
  'Le jardin. On le voit d’ici.':{s:[['L','« Il a demandé Adrien. » Elle me l’avait raconté, à l’école. Je n’avais pas compris.']]},
  // l'église
  'Les enfants…':{s:[['L','Paul Aubry. C’était le petit frère de ma grand-mère. On n’avait pas le droit d’en parler.']]},
  'Ils sont tous là. Ils me barrent le passage.':{r:'Ils sont tous là. Ils nous barrent le passage.'},
  'Une haie d’honneur. Ils me montrent les cordes.':{r:'Une haie d’honneur. Ils nous montrent les cordes.',s:[['L','Je l’ai vu prendre Élise, Adrien. De ma fenêtre. Et j’ai détourné les yeux.'],['A','Tu avais sept ans.'],['L','C’est peut-être ce qui m’a sauvée.']]},
  'Ils lui barrent la route. Pour moi.':{r:'Ils lui barrent la route. Pour nous.'},
  // la crypte
  'Le curé a gardé leurs affaires. Toutes.':{s:[['L','1967. Une seule botte.']]},
  'Quelqu’un vient de souffler la bougie.':{s:[['L','Ce n’est pas moi.']]},
  'Mon nom est déjà gravé.':{s:[['L','Il y en a une autre à côté. La pierre est encore fraîche.']]},
  'Ses bottines. Celles qu’elle portait ce soir-là.':{s:[['L','Nous avions les mêmes.']]},
  'Ils sont descendus avec moi.':{r:'Ils sont descendus avec nous.'},
  // la forêt
  'Il faut que je les laisse me guider.':{r:'Il faut les laisser nous guider.',s:[['L','Si tu me perds, siffle. Je te répondrai.']]},
  'Il est dans la forêt, avec moi.':{r:'Il est dans la forêt, avec nous.',s:[['L','Il suit celui qui marche seul. Reste près de moi.']]},
  // l'antre
  'Elle a pris ma place.':{s:[['L','Elle m’avait dit : « Si le monsieur demande Adrien, je dirai que c’est moi. »'],['A','Tu ne me l’as jamais raconté.'],['L','Je te l’ai écrit. Tous les ans. Tu ne répondais pas.']]},
  'Tu as mis longtemps.':{r:'Vous avez mis longtemps.'},
  'Pardon, Élise.':{s:[['L','Pardon, Élise. J’ai fermé les rideaux.'],['E','Toi, tu m’as vue, Lucie. C’est pour cela que je suis encore là.']]},
  'Il a senti ton nom. Il arrive.':{r:'Il a senti vos noms. Il arrive.'},
  'Tu peux partir. La sortie est derrière moi. Mais alors, il nous gardera tous.':{r:'Vous pouvez partir. La sortie est derrière moi. Mais alors, il nous gardera tous.'},
  'Ou tu fermes les yeux. Et tu ne les ouvres plus. Même si c’est moi qui te le demande.':{r:'Ou vous fermez les yeux, tous les deux. Et vous ne les ouvrez plus. Même si c’est moi qui vous le demande.'},
  'Mon chéri. C’est maman. Regarde-moi.':{r:'Lucie, c’est moi. C’est fini. Tu peux ouvrir les yeux.'}, // ce n'est pas Adrien qui parle
  'Je suis parti. Encore une fois.':{r:'Nous sommes partis. Encore une fois.'},
  // les fins
  'Et des pas d’enfants. Quarante. Ils partent tous vers le soleil.':{s:[['L','Paul marchait devant. J’en suis sûre.']]},
  'Tu es resté.':{r:'Vous êtes restés.'},
  'Cinq minutes, c’est bien assez long.':{s:[['L','Cette fois, je t’ai regardée jusqu’au bout.'],['E','Oui. Maintenant, tu peux regarder ailleurs.']]},
  'Je n’ai plus froid.':{s:[['L','Moi non plus. C’est cela qui me fait peur.']]},
  'Je vois tout, d’ici.':{s:[['L','Je te vois aussi.']]}};
// phrases sans souvenir personnel : c'est celui qui vient d'agir qui les dit
export const NEUTRES=new Set(['Un fusible en bon état.','Dans le tiroir de la maîtresse. Un fusible.','Celui-là vient du groupe électrogène.','Quarante traits. Un par Noël.','Le couvert est mis pour quatre.','Trois fusibles grillés. Le village doit bien en avoir de rechange.','Tout est noir là-dedans. Il me faut du courant avant d’entrer.','Pas sans la carotte. Pas cette fois.','Deux chaînes. Deux treuils, quelque part dans la crypte.','La corde résiste. Ce n’est pas le moment.','Fermée à clé.']);
// objectifs et textes plein écran qui changent quand on est deux
export const TEXTES={
  'Fermer les yeux':'Fermer les yeux tous les deux, en même temps',
  'Sonner les cloches dans le bon ordre':'Sonner les cloches dans le bon ordre, chacun son tour',
  'Fuir par la crypte, à droite de l’autel':'Fuir ensemble par la crypte, à droite de l’autel',
  'Remettre les trois fusibles dans la cabine électrique, au fond de la place, à droite':'Remettre les trois fusibles dans la cabine : l’un les place, l’autre surveille les bonshommes de neige',
  'Remonter la boîte à musique du salon':'Remonter la boîte à musique du salon : l’un tourne la manivelle, l’autre prend la clé',
  'Fermer les yeux et tenir, ou s’enfuir par la galerie du fond':'Fermer les yeux tous les deux et tenir, ou s’enfuir par la galerie du fond',
  'Je l’ai regardé.\nEt il m’a vu.':'L’un de nous l’a regardé.\nEt il nous a vus.',
  'Il n’a pas eu besoin de courir.\nIl savait que je reviendrais.':'Il n’a pas eu besoin de courir.\nIl savait que nous reviendrions.'};
export const FINS={
  'L’aube':'Les cloches de Saint-Orvain ont sonné ce matin-là, et personne ne tirait les cordes. Vous êtes restés tous les deux.',
  'Un Noël de plus':'Saint-Orvain compte désormais deux bonshommes de neige de plus. Ils se font face. Une autre fin existe.'};
