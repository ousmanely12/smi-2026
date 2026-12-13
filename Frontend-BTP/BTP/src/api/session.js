// Chaque onglet du jury reste indépendant de la session normale du navigateur.
export const storage = () => sessionStorage.getItem('batipme_token') ? sessionStorage : localStorage
export const isJury = () => Boolean(sessionStorage.getItem('batipme_token'))
