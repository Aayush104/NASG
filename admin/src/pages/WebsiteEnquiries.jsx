import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import './Website.css';

export default function WebsiteEnquiries() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['website-enquiries'],
    queryFn: async () => (await api.get('/website/enquiries')).data.data,
  });
  const markRead = useMutation({
    mutationFn: id => api.patch('/website/enquiries/' + id + '/read'),
    onSuccess: () => client.invalidateQueries({ queryKey: ['website-enquiries'] }),
  });

  return <div className="website-editor website-enquiries">
    <header className="website-editor-heading"><div><h1>Website enquiries</h1><p>Messages sent through the public contact form.</p></div></header>
    {query.isPending && <p role="status">Loading enquiries…</p>}
    {query.isError && <p role="alert">Enquiries could not be loaded. <button type="button" onClick={() => query.refetch()}>Try again</button></p>}
    {markRead.isError && <p role="alert">The enquiry could not be marked as read.</p>}
    {query.data?.length === 0 && <p>No enquiries have been received.</p>}
    {query.data?.map(item => <details key={item.Id} className="website-item">
      <summary>{item.FirstName} {item.LastName} · {new Date(item.CreatedAt).toLocaleString()}{!item.ReadAt && <strong>Unread</strong>}</summary>
      <div className="website-item-body">
        <p><a href={'mailto:' + item.Email}>{item.Email}</a>{item.Phone && <> · {item.Phone}</>}</p>
        <p className="website-enquiry-message">{item.Message}</p>
        {!item.ReadAt && <div><button type="button" disabled={markRead.isPending} onClick={() => markRead.mutate(item.Id)}>Mark as read</button></div>}
      </div>
    </details>)}
  </div>;
}
