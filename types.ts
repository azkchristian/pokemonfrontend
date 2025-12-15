export interface Trainer {
  id?: number;
  firstName: string;
  lastName: string;
  login: string;
  birthDate: string;
}

export interface PokemonBase {
  id?: number;
  species: string;
  name: string;
  level: number;
  genderTypeCode: "MALE" | "FEMALE" | "NOT_DEFINED";
  isShiny: boolean;
}

export interface Pokemon extends PokemonBase {
  size: number;
  weight: number;
  trainerId?: number;
  boxId?: number;
}

export interface Box {
  id?: number;
  name: string;
}

export interface Trade {
  id?: number;
  statusCode: "PROPOSITION" | "ACCEPTED" | "DECLINED";
  sender: { id: number; pokemons: number[] };
  receiver: { id: number; pokemons: number[] };
}
