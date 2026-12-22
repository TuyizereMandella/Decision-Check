import React, { useState } from 'react';
import ForgeReconciler, { Link, LoadingButton, SectionMessage, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [state, setState] = useState({});
  const run = async () => {
    setState({ loading: true });
    try {
      const result = await invoke('check');
      setState(result.error ? { error: result.error } : { data: result });
    } catch (e) {
      setState({ error: 'Could not reach Decision Check. Reload the ticket and try again.' });
    }
  };
  const { loading, data, error } = state;
  return (
    <Stack space="space.150">
      <LoadingButton appearance="primary" isLoading={loading} onClick={run}>Check decisions</LoadingButton>
      {error && (
        <SectionMessage appearance="error">
          <Text>{error}</Text>
        </SectionMessage>
      )}
      {data && data.skipped > 0 && (
        <Text>{data.skipped} decision page(s) could not be read and were skipped.</Text>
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
