import React, { useState } from 'react';
import ForgeReconciler, { Link, LoadingButton, SectionMessage, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [state, setState] = useState({});
  const run = async () => {
    setState({ loading: true });
    try {
      setState({ data: await invoke('check') });
    } catch (e) {
      setState({ error: true });
    }
  };
  const { loading, data, error } = state;
  return (
    <Stack space="space.150">
      <LoadingButton appearance="primary" isLoading={loading} onClick={run}>Check decisions</LoadingButton>
      {error && (
        <SectionMessage appearance="error">
          <Text>Could not read decisions. Check that you can open Confluence, then try again.</Text>
        </SectionMessage>
      )}
      {data && data.related.length === 0 && (
        <SectionMessage appearance="information">
          <Text>
            {data.total === 0
              ? 'No decisions recorded yet. Label a Confluence page "decision" to start.'
              : `No related decision found among ${data.total}. If you are deciding something new, record it.`}
          </Text>
        </SectionMessage>
      )}
      {data && data.related.map((d) => (
        <SectionMessage key={d.url} appearance="warning" title={d.title}>
          <Text>Updated {d.updated}. Matching words: {d.matched.slice(0, 6).join(', ')}</Text>
          <Text><Link href={d.url} openNewTab>Read decision</Link></Text>
        </SectionMessage>
      ))}
      {data && data.related.length > 0 && (
        <Text>Ask the Decision Check agent in Rovo whether any of these conflict.</Text>
      )}
    </Stack>
  );
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
