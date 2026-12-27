// Advance this date only when a new editorial version is actually prepared.
export const updatedAt='2026-12-26';
export const release='1.2';
export const updateLabel={fr:'Dernière mise à jour',en:'Last updated',es:'Última actualización'};

export const hasEditorialUpdate=(type:string)=>['home','library','interview','topics','topic','references','elvita','authors','author','reference','timeline','updates','about'].includes(type);
