import { Stack, useLocalSearchParams } from "expo-router";
import { AppPage } from "@/components/app-page";
import { MoveList } from "@/components/moves/MoveList";

export default function PokemonMovesScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Number(Array.isArray(params.id) ? params.id[0] : params.id);

  return (
    <AppPage>
      <Stack.Screen options={{ title: `Attaques #${id}`, animation: "none" }} />
      <MoveList pokemonId={id} />
    </AppPage>
  );
}
